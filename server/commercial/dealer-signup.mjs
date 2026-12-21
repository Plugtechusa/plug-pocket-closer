import {randomUUID} from "node:crypto";
import {validateDealerRegistration,registrationQuote} from "../../src/data/dealerSignup.js";
import {emptyWorkspace,applyCommand,PerformanceError} from "../../src/performance/domain.js";
import {transaction,one,nowIso} from "../performance/store.mjs";
import {uuid} from "../performance/coach.mjs";
const fail=(message,status=400)=>{throw new PerformanceError(message,status)};
const publicRow=r=>r?{id:r.id,status:r.status,locationId:r.location_id,createdAt:r.created_at,reviewedAt:r.reviewed_at,registration:r.details,quote:registrationQuote(r.details)}:null;
// The browser can only submit a request for its verified identity and read its own status.
// It cannot approve, assign admins, create licenses or grant training credits.
export async function dealerSignupCommand(pool,user,body){
 if(!uuid(user?.id)||typeof user.email!=="string")fail("Verified account required.",403);
 if(body.action==="status"){
  if(Object.keys(body).some(k=>k!=="action"))fail("Invalid request.");
  const entry=await one(pool,"SELECT id,status,location_id,created_at,reviewed_at,details FROM commercial.dealer_applications WHERE user_id=$1",[user.id]);
  return {email:user.email,application:publicRow(entry)};
 }
 if(body.action!=="submit"||Object.keys(body).some(k=>!["action","registration"].includes(k)))fail("Invalid registration request.");
 let registration;try{registration=validateDealerRegistration(body.registration);}catch(e){fail(e.message);}
 if(registration.email!==user.email.toLowerCase())fail("Use the email from your verified account.",403);
 const result=await transaction(pool,async c=>{
  // One application per verified account in the pilot. Multiple rooftops require separate review.
  await c.query("INSERT INTO commercial.dealer_applications(id,user_id,email,details) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT(user_id) DO NOTHING",[randomUUID(),user.id,user.email.toLowerCase(),JSON.stringify(registration)]);
  const row=await one(c,"SELECT id,status,location_id,created_at,reviewed_at,details FROM commercial.dealer_applications WHERE user_id=$1",[user.id]);
  if(!row)fail("Registration unavailable.",503);
  return publicRow(row);
 });
 return {email:user.email,application:result};
}
export async function reviewDealerApplication(pool,{applicationId,decision,verifiedEmail,reviewNote}){
 // Operator-only: manually verify the real dealership, applicant and authority
 // independently. A verified email alone is not proof of dealership ownership.
 if(!uuid(applicationId)||!["approve","reject"].includes(decision)||typeof verifiedEmail!=="string"||typeof reviewNote!=="string"||reviewNote.trim().length<10||reviewNote.length>500)fail("Valid application, verification email and review note required.");
 return transaction(pool,async c=>{
  const row=await one(c,"SELECT * FROM commercial.dealer_applications WHERE id=$1 FOR UPDATE",[applicationId]);
  if(!row||row.email!==verifiedEmail.trim().toLowerCase())fail("Application unavailable or email mismatch.",404);
  if(row.status!=="pending")return {id:row.id,status:row.status,locationId:row.location_id};
  if(decision==="reject"){
   await c.query("UPDATE commercial.dealer_applications SET status='rejected',reviewed_at=now(),review_note=$2 WHERE id=$1",[row.id,reviewNote.trim()]);
   return {id:row.id,status:"rejected",locationId:null};
  }
  const r=validateDealerRegistration(row.details);
  await c.query("SELECT pg_advisory_xact_lock(678992201)");
  // This deliberately requires operator review of duplicates; exact normalized
  // dealer name is an additional guard, not a claim to universal entity matching.
  if(await one(c,"SELECT id FROM dealership.locations WHERE lower(trim(name))=lower(trim($1))",[r.name]))fail("A matching location exists. Resolve dealership ownership and duplication before approval.",409);
  const locationId=randomUUID();
  await c.query("INSERT INTO dealership.locations(id,name) VALUES($1,$2)",[locationId,r.name]);
  await c.query("INSERT INTO dealership.members(location_id,user_id,role,active) VALUES($1,$2,'manager',true)",[locationId,row.user_id]);
  let s=emptyWorkspace(locationId,r.name);
  s.members.push({id:row.user_id,name:r.adminName,role:"admin",title:r.adminTitle,active:true,teamIds:[]});
  s=applyCommand(s,row.user_id,{type:"profile.update",profile:{...s.profile,name:r.name,kind:r.kind,segments:r.segments,makes:r.makes},adminTitle:r.adminTitle,setupTeams:true,enableBDC:r.roles.bdcManager+r.roles.bdcStaff>0},{now:nowIso(),id:randomUUID}).state;
  await c.query("INSERT INTO performance.workspaces(location_id,state) VALUES($1,$2::jsonb)",[locationId,JSON.stringify(s)]);
  await c.query("UPDATE commercial.dealer_applications SET status='approved',location_id=$2,reviewed_at=now(),review_note=$3 WHERE id=$1",[row.id,locationId,reviewNote.trim()]);
  // An approved location has no license, credit, paid order or seats until verified payment.
  return {id:row.id,status:"approved",locationId};
 });
}
