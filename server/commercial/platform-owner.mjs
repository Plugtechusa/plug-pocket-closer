import {randomUUID} from "node:crypto";
import {PerformanceError} from "../../src/performance/domain.js";
import {uuid} from "../performance/coach.mjs";
import {one,transaction} from "../performance/store.mjs";
import {PERFORMANCE_TIERS} from "../../src/data/dealershipPlans.js";
const fail=(message,status=400)=>{throw new PerformanceError(message,status)};
const fields=(body,keys)=>{if(Object.keys(body).some(k=>!keys.includes(k)))fail("Invalid owner request.")};
const clean=(v,max,min=1)=>{if(typeof v!=="string"||v.trim().length<min||v.trim().length>max)fail("Enter a valid reference or note.");return v.trim()};
const rows=async(c,q,p=[])=>(await c.query(q,p)).rows;
const month="date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'";
const active="l.status='active' AND l.starts_at<=now() AND l.ends_at>now()";
export function ownerSummary(locations,applications,usage){
 return {locations:locations.length,activeLicenses:locations.filter(l=>l.licensed).length,unpricedLicenses:locations.filter(l=>l.licensed&&!PERFORMANCE_TIERS.some(t=>t.id===l.tier_id)).length,
  mrrCents:locations.reduce((n,l)=>n+(l.licensed?(PERFORMANCE_TIERS.find(t=>t.id===l.tier_id)?.monthlyCents||0):0),0),
  seats:locations.reduce((n,l)=>n+Number(l.seats),0),capacity:locations.reduce((n,l)=>n+(l.licensed?Number(l.capacity):0),0),
  academyActive:locations.reduce((n,l)=>n+Number(l.academy_active),0),academyGraduated:locations.reduce((n,l)=>n+Number(l.graduated),0),
  pending:applications.filter(a=>a.status==="pending").length,aiRequests:usage.reduce((n,u)=>n+Number(u.requests),0),
  aiMicro:usage.reduce((n,u)=>n+Number(u.cost_micro),0)};
}
async function authorized(c,user){
 if(!uuid(user?.id)||!await one(c,"SELECT user_id FROM platform.owners WHERE user_id=$1 AND active",[user.id]))fail("Platform owner access is not assigned to this account.",403);
}
async function snapshot(c,config){
 // Bounded pilot; explicit failure instead of silent partial platform totals.
 const counts=await one(c,"SELECT (SELECT count(*) FROM dealership.locations) AS locations,(SELECT count(*) FROM commercial.dealer_applications) AS applications,(SELECT count(*) FROM platform.actions) AS actions");
 if(Number(counts.locations)>500||Number(counts.applications)>500||Number(counts.actions)>2000)fail("Dashboard pilot reporting limit reached. Contact platform operations.",503);
 const locations=await rows(c,`SELECT d.id,d.name,l.tier_id,l.capacity,l.ends_at,coalesce(${active},false) AS licensed,
  (SELECT count(*) FROM dealership.members m WHERE m.location_id=d.id AND m.active)::int AS members,
  (SELECT count(*) FROM dealership.performance_seats s WHERE s.location_id=d.id)::int AS seats,
  (SELECT count(*) FROM dealership.academy_enrollments a WHERE a.location_id=d.id AND a.revoked_at IS NULL AND a.user_id IS NULL)::int AS academy_unused,
  (SELECT count(*) FROM dealership.academy_enrollments a WHERE a.location_id=d.id AND a.revoked_at IS NULL AND a.assigned_at<=now() AND a.expires_at>now() AND a.graduated_at IS NULL)::int AS academy_active,
  (SELECT count(*) FROM dealership.academy_enrollments a WHERE a.location_id=d.id AND a.graduated_at IS NOT NULL AND a.revoked_at IS NULL)::int AS graduated,
  (SELECT coalesce(sum(a.paid_cents),0) FROM dealership.academy_enrollments a WHERE a.location_id=d.id AND a.revoked_at IS NULL AND a.purchased_at>=${month})::bigint AS academy_month_cents
  FROM dealership.locations d LEFT JOIN dealership.performance_licenses l ON l.location_id=d.id ORDER BY d.name`);
 const applications=await rows(c,"SELECT id,email,details,status,location_id,created_at,reviewed_at FROM commercial.dealer_applications ORDER BY created_at DESC");
 const usage=await rows(c,`SELECT a.location_id,d.name,count(*)::int AS requests,count(*) FILTER(WHERE a.status='done')::int AS completed,count(*) FILTER(WHERE a.status='failed')::int AS failed,count(*) FILTER(WHERE a.status='pending')::int AS pending,coalesce(sum(a.cost_micro),0)::bigint AS cost_micro FROM performance.ai_requests a JOIN dealership.locations d ON d.id=a.location_id WHERE a.created_at>=${month} GROUP BY a.location_id,d.name ORDER BY sum(a.cost_micro) DESC`);
 const orders=await rows(c,`SELECT o.location_id,d.name,o.mode,o.state,count(*)::int AS records,sum(o.quantity*o.unit_cents)::bigint AS face_cents FROM commercial.orders o JOIN dealership.locations d ON d.id=o.location_id WHERE o.created_at>=${month} GROUP BY o.location_id,d.name,o.mode,o.state ORDER BY d.name,o.mode,o.state`);
 const actions=await rows(c,"SELECT id,actor_id,kind,target_id,details,created_at FROM platform.actions ORDER BY created_at,id");
 return {locations,applications,usage,orders,actions,summary:ownerSummary(locations,applications,usage),config,asOf:new Date().toISOString()};
}
export async function platformOwnerCommand(pool,user,body,config){
 await authorized(pool,user);
 if(body.action==="access"){fields(body,["action"]);return {authorized:true,mfaRequired:user.aal!=="aal2"};}
 if(user.aal!=="aal2")fail("Authenticator verification is required for platform administration.",403);
 if(body.action==="dashboard"){fields(body,["action"]);return snapshot(pool,config);}
 if(!uuid(body.requestId))fail("Invalid request reference.");
 return transaction(pool,async c=>{
  await authorized(c,user);await c.query("SELECT pg_advisory_xact_lock(73509284)");
  const old=await one(c,"SELECT id,actor_id FROM platform.actions WHERE id=$1",[body.requestId]);
  if(old){if(old.actor_id!==user.id)fail("Request reference unavailable.",409);return {saved:true};}
  const n=Number((await one(c,"SELECT count(*) AS n FROM platform.actions")).n);if(n>=2000)fail("Administration worklist limit reached.",503);
  let kind,target,details;
  if(body.action==="review"){
   fields(body,["action","requestId","applicationId","decision","verifiedEmail","note"]);
   if(!uuid(body.applicationId)||!["approve","reject"].includes(body.decision))fail("Invalid decision.");
   const a=await one(c,"SELECT id,email,status,details FROM commercial.dealer_applications WHERE id=$1",[body.applicationId]);
   if(!a||a.status!=="pending")fail("Only pending applications can be reviewed.",409);
   if(a.email!==clean(body.verifiedEmail,254).toLowerCase())fail("Verified applicant email must match.",409);
   if(await one(c,"SELECT id FROM platform.actions WHERE target_id=$1 AND kind='review'",[a.id]))fail("A review is already queued.",409);
   kind="review";target=a.id;details={decision:body.decision,verifiedEmail:a.email,note:clean(body.note,500,10)};
  }else if(body.action==="case.open"){
   fields(body,["action","requestId","locationId","subject","category","note"]);
   if(!uuid(body.locationId)||!await one(c,"SELECT id FROM dealership.locations WHERE id=$1",[body.locationId]))fail("Select a dealership.");
   if(!["Onboarding","Billing","Training","Technical","Other"].includes(body.category))fail("Invalid category.");
   kind="case_open";target=randomUUID();details={locationId:body.locationId,subject:clean(body.subject,120),category:body.category,note:clean(body.note,1000)};
  }else if(body.action==="case.status"){
   fields(body,["action","requestId","caseId","status","note"]);
   if(!uuid(body.caseId)||!await one(c,"SELECT id FROM platform.actions WHERE target_id=$1 AND kind='case_open'",[body.caseId]))fail("Support case unavailable.",404);
   if(!["Open","In progress","Resolved"].includes(body.status))fail("Invalid case status.");
   kind="case_status";target=body.caseId;details={status:body.status,note:clean(body.note,1000)};
  }else fail("Unknown owner action.");
  await c.query("INSERT INTO platform.actions(id,actor_id,kind,target_id,details) VALUES($1,$2,$3,$4,$5::jsonb)",[body.requestId,user.id,kind,target,JSON.stringify(details)]);
  return {saved:true};
 });
}
