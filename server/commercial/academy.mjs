import {randomUUID,randomInt} from "node:crypto";
import {BANK} from "./academy-bank.mjs";
import {uuid} from "../performance/coach.mjs";
import {transaction,one,lockLocation,inviteSecret,hashCode,saveWorkspace} from "../performance/store.mjs";
import {CheckoutError} from "../checkout.mjs";
const fail=(status,message)=>{throw new CheckoutError(status,message);};
const text=(v,n)=>typeof v==="string"&&v.trim()&&v.trim().length<=n?v.trim():fail(400,"Invalid name or email.");
async function admin(c,id,userId){
 if(!uuid(id)||!uuid(userId))fail(400,"Invalid dealership.");
 const row=await one(c,`SELECT w.state FROM performance.workspaces w JOIN dealership.members m ON m.location_id=w.location_id AND m.user_id=$2 AND m.active AND m.role='manager' WHERE w.location_id=$1`,[id,userId]);
 if(!row||!row.state.members.some(m=>m.id===userId&&m.active&&m.role==="admin"))fail(403,"GM/GSM permission required.");return row.state;
}
const enrollmentSql=`SELECT e.id,e.location_id,e.user_id,e.assigned_at,e.expires_at,e.graduated_at,e.revoked_at,l.name AS dealership
 FROM dealership.academy_enrollments e JOIN dealership.locations l ON l.id=e.location_id
 JOIN dealership.members m ON m.location_id=e.location_id AND m.user_id=e.user_id AND m.active AND m.role='salesperson'`;
async function learner(c,userId,enrollmentId,{active=true}={}){
 if(!uuid(enrollmentId))fail(400,"Invalid enrollment.");
 const e=await one(c,enrollmentSql+" WHERE e.id=$1 AND e.user_id=$2",[enrollmentId,userId]);
 if(!e||e.revoked_at||(active&&(e.graduated_at||new Date(e.expires_at)<=new Date()||new Date(e.assigned_at)>new Date())))fail(403,"Active Academy enrollment required.");
 return e;
}
async function listProgress(c,eid){return (await c.query("SELECT module_id,best_score,attempts,completed_at FROM commercial.academy_progress WHERE enrollment_id=$1 ORDER BY module_id",[eid])).rows;}
export async function listEnrollments(pool,userId){
 return (await pool.query(enrollmentSql+" WHERE e.user_id=$1 AND e.revoked_at IS NULL ORDER BY e.assigned_at DESC",[userId])).rows;
}
const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
async function currentModule(c,id){const rows=await listProgress(c,id),ids=new Set(rows.filter(x=>x.completed_at).map(x=>x.module_id));for(let i=0;i<=18;i++)if(!ids.has(i))return i;return null;}
export async function academyCommand(pool,user,body){
 if(body.action==="locations")return {enrollments:await listEnrollments(pool,user.id)};
 if(body.action==="view"){
  const e=await learner(pool,user.id,body.enrollmentId,{active:false});return {enrollment:e,progress:await listProgress(pool,e.id),nextModule:await currentModule(pool,e.id)};
 }
 if(body.action==="manager"){
  await admin(pool,body.locationId,user.id);
  const rows=(await pool.query(`SELECT e.id,e.user_id,e.assigned_at,e.expires_at,e.graduated_at,e.revoked_at,i.name AS invited_name,i.email AS invited_email,i.expires_at AS invite_expires,
 (SELECT count(*)::int FROM commercial.academy_progress p WHERE p.enrollment_id=e.id AND p.completed_at IS NOT NULL) AS completed,
 EXISTS(SELECT 1 FROM dealership.performance_seats s WHERE s.location_id=e.location_id AND s.user_id=e.user_id) AS has_seat
 FROM dealership.academy_enrollments e LEFT JOIN commercial.academy_invites i ON i.enrollment_id=e.id AND i.expires_at>now()
 WHERE e.location_id=$1 ORDER BY e.purchased_at,e.id`,[body.locationId])).rows;
  const s=await admin(pool,body.locationId,user.id);
  return {enrollments:rows.map(r=>({...r,name:s.members.find(m=>m.id===r.user_id)?.name||r.invited_name||"Unassigned"}))};
 }
 if(body.action==="invite"){
  const name=text(body.name,100),email=text(body.email,254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!uuid(body.enrollmentId))fail(400,"Invalid invitation.");
  return transaction(pool,async c=>{
   await lockLocation(c,body.locationId);await admin(c,body.locationId,user.id);
   const e=await one(c,"SELECT id FROM dealership.academy_enrollments WHERE id=$1 AND location_id=$2 AND user_id IS NULL AND revoked_at IS NULL",[body.enrollmentId,body.locationId]);
   if(!e)fail(409,"Unused paid enrollment required.");
   await c.query("DELETE FROM commercial.academy_invites WHERE enrollment_id=$1 AND expires_at<=now()",[e.id]);
   if(await one(c,"SELECT id FROM commercial.academy_invites WHERE enrollment_id=$1",[e.id]))fail(409,"Invitation is already pending; revoke it first.");
   const {code,hash}=inviteSecret();
   await c.query("INSERT INTO commercial.academy_invites(id,location_id,enrollment_id,name,email,hash,created_by,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,now()+interval '7 days')",[randomUUID(),body.locationId,e.id,name,email,hash,user.id]);
   return {code};
  });
 }
 if(body.action==="revokeInvite"){
  return transaction(pool,async c=>{await lockLocation(c,body.locationId);await admin(c,body.locationId,user.id);await c.query("DELETE FROM commercial.academy_invites WHERE location_id=$1 AND enrollment_id=$2",[body.locationId,body.enrollmentId]);return {ok:true};});
 }
 if(body.action==="redeem"){
  if(typeof body.code!=="string"||!/^[-_A-Za-z0-9]{32}$/.test(body.code))fail(400,"Invalid invitation code.");
  return transaction(pool,async c=>{
   const hash=hashCode(body.code),invite=await one(c,"SELECT * FROM commercial.academy_invites WHERE hash=$1 AND expires_at>now()",[hash]);
   if(!invite||invite.email!==user.email)fail(403,"Invitation unavailable or email does not match.");
   await lockLocation(c,invite.location_id);
   const current=await one(c,"SELECT * FROM commercial.academy_invites WHERE hash=$1 AND expires_at>now()",[hash]);
   if(!current||current.email!==user.email)fail(403,"Invitation unavailable.");
   const e=await one(c,"SELECT id FROM dealership.academy_enrollments WHERE id=$1 AND user_id IS NULL AND revoked_at IS NULL",[current.enrollment_id]);if(!e)fail(409,"Enrollment unavailable.");
   const w=await one(c,"SELECT state FROM performance.workspaces WHERE location_id=$1",[current.location_id]);
   const state=w.state,existing=state.members.find(m=>m.id===user.id);
   if(existing&&existing.role!=="rep")fail(403,"A manager account cannot claim a salesperson enrollment.");
   // Academy-only enrollment does not automatically consume a Performance seat.
   await c.query("INSERT INTO dealership.members(location_id,user_id,role,active) VALUES($1,$2,'salesperson',true) ON CONFLICT(location_id,user_id) DO UPDATE SET active=true WHERE dealership.members.role='salesperson'",[current.location_id,user.id]);
   if(existing)existing.active=true;else state.members.push({id:user.id,name:current.name,role:"rep",title:"Sales Staff",teamIds:[],active:true});
   state.version++;await saveWorkspace(c,state);
   await c.query("SELECT dealership.assign_academy_enrollment($1,$2,$3)",[current.location_id,e.id,user.id]);
   await c.query("DELETE FROM commercial.academy_invites WHERE id=$1",[current.id]);
   return {enrollmentId:e.id};
  });
 }
 if(body.action==="graduate"||body.action==="activatePerformance"){
  return transaction(pool,async c=>{
   await lockLocation(c,body.locationId);const state=await admin(c,body.locationId,user.id);
   const e=await one(c,"SELECT * FROM dealership.academy_enrollments WHERE id=$1 AND location_id=$2 AND user_id IS NOT NULL AND revoked_at IS NULL",[body.enrollmentId,body.locationId]);if(!e)fail(404,"Enrollment unavailable.");
   if(body.action==="graduate"){
    if(e.graduated_at)return {graduated:true};
    if(new Date(e.expires_at)<=new Date())fail(409,"Enrollment expired.");
    if(await currentModule(c,e.id)!==null)fail(409,"All 19 modules must be complete.");
    await c.query("UPDATE dealership.academy_enrollments SET graduated_at=now() WHERE id=$1",[e.id]);return {graduated:true};
   }
   const member=state.members.find(m=>m.id===e.user_id&&m.active&&m.role==="rep");
   if(!member)fail(409,"Active member required.");
   if(!state.teams.some(t=>t.id===body.teamId))fail(400,"Select a configured team.");
   if(state.teams.find(t=>t.id===body.teamId).department==="bdc")member.title="BDC Staff";else if(member.title==="BDC Staff")member.title="Sales Staff";
   member.teamIds=[body.teamId];
   try{await c.query("SELECT dealership.assign_performance_seat($1,$2)",[body.locationId,e.user_id]);}catch(err){if(err.code==="P0001")fail(409,"An active Performance license with an available seat is required.");throw err;}
   state.version++;await saveWorkspace(c,state);return {hasSeat:true};
  });
 }
 if(!["orientation","start","submit"].includes(body.action))fail(400,"Unknown Academy action.");
 return transaction(pool,async c=>{
  const e=await learner(c,user.id,body.enrollmentId);await lockLocation(c,e.location_id);await learner(c,user.id,e.id);
  const next=await currentModule(c,e.id);
  if(body.action==="orientation"){
   if(next!==0)return {ok:true};
   await c.query("INSERT INTO commercial.academy_progress(enrollment_id,module_id,best_score,completed_at) VALUES($1,0,100,now()) ON CONFLICT DO NOTHING",[e.id]);return {ok:true};
  }
  if(body.action==="start"){
   const module=body.moduleId;if(!Number.isInteger(module)||!BANK[module]||next===0||(next!==null&&module>next))fail(403,"Complete prior modules before starting this assessment.");
   const count=await one(c,"SELECT count(*)::int AS n FROM commercial.academy_challenges WHERE enrollment_id=$1 AND module_id=$2 AND expires_at>now()-interval '24 hours'",[e.id,module]);
   if(count.n>=5)fail(429,"Daily assessment attempt limit reached.");
   const id=randomUUID(),orders=BANK[module].map(q=>shuffle(q.options.map((_,i)=>i)));
   await c.query("INSERT INTO commercial.academy_challenges(id,enrollment_id,module_id,choice_orders,expires_at) VALUES($1,$2,$3,$4::jsonb,now()+interval '30 minutes')",[id,e.id,module,JSON.stringify(orders)]);
   return {challenge:{id,moduleId:module,questions:BANK[module].map((q,i)=>({question:q.question,options:orders[i].map(j=>q.options[j])}))}};
  }
  if(!uuid(body.challengeId)||!Array.isArray(body.answers))fail(400,"Invalid assessment.");
  const ch=await one(c,"SELECT * FROM commercial.academy_challenges WHERE id=$1 AND enrollment_id=$2 AND expires_at>now() AND used_at IS NULL",[body.challengeId,e.id]);
  if(!ch)fail(409,"Assessment expired or already submitted.");
  const questions=BANK[ch.module_id],orders=ch.choice_orders;
  if(body.answers.length!==questions.length||body.answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=orders[i].length))fail(400,"Answer every question.");
  const correct=body.answers.map((a,i)=>orders[i][a]===0);
  const score=Math.round(correct.filter(Boolean).length/questions.length*100),passed=score>=70;
  await c.query("UPDATE commercial.academy_challenges SET used_at=now() WHERE id=$1",[ch.id]);
  await c.query(`INSERT INTO commercial.academy_progress(enrollment_id,module_id,best_score,attempts,completed_at) VALUES($1,$2,$3,1,CASE WHEN $4::boolean THEN now() ELSE NULL END)
    ON CONFLICT(enrollment_id,module_id) DO UPDATE SET best_score=GREATEST(commercial.academy_progress.best_score,EXCLUDED.best_score),attempts=commercial.academy_progress.attempts+1,completed_at=COALESCE(commercial.academy_progress.completed_at,EXCLUDED.completed_at),updated_at=now()`,[e.id,ch.module_id,score,passed]);
  return {score,passed,correct,feedback:questions.map((q,i)=>correct[i]?"Correct.":"Review this module and practice applying the concept.")};
 });
}
