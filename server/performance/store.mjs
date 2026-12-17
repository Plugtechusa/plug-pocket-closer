import {createHash,randomBytes,randomUUID} from "node:crypto";
import {PerformanceError,emptyWorkspace,actorFor,applyCommand,acceptInvitation,workspaceView} from "../../src/performance/domain.js";
import {LIVE_BANK} from "./bank.mjs";
import {uuid} from "./coach.mjs";
export const nowIso=()=>new Date().toISOString();
const fail=(message,status)=>{throw new PerformanceError(message,status);};
export const hashCode=code=>createHash("sha256").update(code).digest("hex");
export const one=async(c,q,params=[]) => (await c.query(q,params)).rows[0];
export async function transaction(pool,fn){
  const c=await pool.connect();try{await c.query("BEGIN");const result=await fn(c);await c.query("COMMIT");return result;}
  catch(e){await c.query("ROLLBACK").catch(()=>{});throw e;}finally{c.release();}
}
export async function lockLocation(c,locationId){
  if(!uuid(locationId))fail("Invalid dealership location.",400);
  if(!await one(c,"SELECT id FROM dealership.locations WHERE id=$1 FOR UPDATE",[locationId]))fail("Workspace unavailable.",404);
}
export async function loadWorkspace(c,locationId,userId){
  if(!uuid(locationId)||!uuid(userId))fail("Invalid location.",400);
  const row=await one(c,`SELECT w.state,m.role,l.capacity FROM performance.workspaces w
    JOIN dealership.members m ON m.location_id=w.location_id AND m.user_id=$2 AND m.active
    JOIN dealership.performance_licenses l ON l.location_id=w.location_id AND l.status='active' AND l.starts_at<=now() AND l.ends_at>now()
    WHERE w.location_id=$1 AND (m.role='manager' OR EXISTS(SELECT 1 FROM dealership.performance_seats s WHERE s.location_id=w.location_id AND s.user_id=m.user_id))`,[locationId,userId]);
  if(!row)fail("An active Performance license and assigned dealership access are required.",403);
  const actor=actorFor(row.state,userId);
  if((actor.role==="rep"&&row.role!=="salesperson")||(actor.role!=="rep"&&row.role!=="manager"))fail("Workspace role does not match verified membership.",403);
  return row.state;
}
export async function loadCoachWorkspace(c,locationId,userId){
 if(!uuid(locationId)||!uuid(userId))fail("Invalid location.",400);
 const access=await one(c,"SELECT * FROM dealership.coach_access($1,$2)",[locationId,userId]);
 if(access?.performance)return {workspace:await loadWorkspace(c,locationId,userId),performance:true};
 if(!access?.academy)fail("Salesperson practice requires an active Academy enrollment or licensed Performance seat.",403);
 const row=await one(c,"SELECT state FROM performance.workspaces WHERE location_id=$1",[locationId]);
 if(!row||actorFor(row.state,userId).role!=="rep")fail("Salesperson practice requires verified membership.",403);
 return {workspace:row.state,performance:false};
}
export async function saveWorkspace(c,state){
  const json=JSON.stringify(state);if(Buffer.byteLength(json)>15000000)fail("Workspace retention limit reached.",409);
  await c.query("UPDATE performance.workspaces SET state=$1::jsonb,updated_at=now() WHERE location_id=$2",[json,state.locationId]);
}
export async function rateLimit(pool,id){
  const r=await one(pool,`INSERT INTO performance.rate_limits(user_id,minute,count) VALUES($1,date_trunc('minute',now()),1)
    ON CONFLICT(user_id,minute) DO UPDATE SET count=performance.rate_limits.count+1 RETURNING count`,[id]);
  if(Number(r.count)>60)fail("Too many requests. Try again shortly.",429);
}
export function inviteSecret(){const code=randomBytes(24).toString("base64url");return {code,hash:hashCode(code)};}
export async function listLocations(pool,userId){
  const r=await pool.query(`SELECT w.location_id AS id,COALESCE(w.state->'profile'->>'name',d.name) AS name
    FROM performance.workspaces w JOIN dealership.locations d ON d.id=w.location_id
    JOIN dealership.members m ON m.location_id=w.location_id AND m.user_id=$1 AND m.active
    JOIN dealership.performance_licenses l ON l.location_id=w.location_id AND l.status='active' AND l.starts_at<=now() AND l.ends_at>now()
    WHERE (m.role='manager' OR EXISTS(SELECT 1 FROM dealership.performance_seats s WHERE s.location_id=w.location_id AND s.user_id=m.user_id))
    AND EXISTS(SELECT 1 FROM jsonb_array_elements(w.state->'members') j WHERE j->>'id'=$1::text AND j->>'active'='true')
    ORDER BY name`,[userId]);
  return r.rows;
}
export async function viewWorkspace(pool,userId,locationId){
  const state=await loadWorkspace(pool,locationId,userId);
  return workspaceView(state,userId,nowIso(),LIVE_BANK);
}
export async function mutateWorkspace(pool,userId,locationId,command){
  return transaction(pool,async c=>{
    await lockLocation(c,locationId);
    const s=await loadWorkspace(c,locationId,userId);
    const out=applyCommand(s,userId,command,{now:nowIso(),id:randomUUID,questionBank:LIVE_BANK,inviteSecret});
    if(command.type==="member.invite"){
      const i=out.state.invites.at(-1);
      await c.query("INSERT INTO performance.invites(hash,location_id,invitation_id,expires_at) VALUES($1,$2,$3,$4)",[i.hash,locationId,i.id,i.expiresAt]);
    }
    if(command.type==="member.revokeInvite")await c.query("DELETE FROM performance.invites WHERE location_id=$1 AND invitation_id=$2",[locationId,command.inviteId]);
    if(command.type==="member.deactivate"){
      // Authorized domain transition above; release paid seat and disable DB membership atomically.
      await c.query("SELECT dealership.release_performance_seat($1,$2)",[locationId,command.memberId]);
      await c.query("UPDATE dealership.members SET active=false WHERE location_id=$1 AND user_id=$2",[locationId,command.memberId]);
    }
    await saveWorkspace(c,out.state);
    return {view:workspaceView(out.state,userId,nowIso(),LIVE_BANK),result:out.result};
  });
}
export async function redeemInvite(pool,user,code){
  if(typeof code!=="string"||!/^[-_A-Za-z0-9]{32}$/.test(code))fail("Invalid invitation code.",400);
  const hash=hashCode(code);
  return transaction(pool,async c=>{
    const lookup=await one(c,"SELECT location_id,invitation_id FROM performance.invites WHERE hash=$1 AND expires_at>now()",[hash]);
    if(!lookup)fail("Invitation unavailable or expired.",403);
    await lockLocation(c,lookup.location_id);
    const current=await one(c,"SELECT invitation_id FROM performance.invites WHERE hash=$1 AND expires_at>now()",[hash]);
    const row=await one(c,"SELECT w.state FROM performance.workspaces w JOIN dealership.performance_licenses l ON l.location_id=w.location_id AND l.status='active' AND l.starts_at<=now() AND l.ends_at>now() WHERE w.location_id=$1",[lookup.location_id]);
    if(!current||!row)fail("Invitation unavailable.",403);
    const accepted=acceptInvitation(row.state,{invitationId:lookup.invitation_id,hash,userId:user.id,verifiedEmail:user.email},nowIso());
    const role=accepted.member.role==="rep"?"salesperson":"manager";
    await c.query("INSERT INTO dealership.members(location_id,user_id,role,active) VALUES($1,$2,$3,true) ON CONFLICT(location_id,user_id) DO UPDATE SET role=EXCLUDED.role,active=true",[lookup.location_id,user.id,role]);
    if(role==="salesperson"){
      try{await c.query("SELECT dealership.assign_performance_seat($1,$2)",[lookup.location_id,user.id]);}catch(e){if(e.code==="P0001")fail("No licensed salesperson seat is available. Contact your manager.",409);throw e;}
    }
    await saveWorkspace(c,accepted.state);
    await c.query("DELETE FROM performance.invites WHERE hash=$1",[hash]);
    return {locationId:lookup.location_id};
  });
}
// Explicit operator-only commissioning. Requires an already-active, separately
// authorized license. No API route, charge or self-creation.
export async function provisionWorkspace(pool,{locationId,adminId,adminName,name}){
  if(!uuid(adminId)||typeof adminName!=="string"||!adminName.trim()||adminName.length>100||typeof name!=="string"||!name.trim()||name.length>100)fail("Invalid provisioning details.");
  return transaction(pool,async c=>{
    await lockLocation(c,locationId);
    if(!await one(c,"SELECT 1 FROM dealership.performance_licenses WHERE location_id=$1 AND status='active' AND starts_at<=now() AND ends_at>now()",[locationId]))fail("A verified active license is required.");
    if(await one(c,"SELECT location_id FROM performance.workspaces WHERE location_id=$1",[locationId]))fail("Workspace already exists.",409);
    const s=emptyWorkspace(locationId,name.trim());s.members.push({id:adminId,name:adminName.trim(),role:"admin",title:"GM",teamIds:[],active:true});
    await c.query("INSERT INTO dealership.members(location_id,user_id,role,active) VALUES($1,$2,'manager',true) ON CONFLICT(location_id,user_id) DO UPDATE SET role='manager',active=true",[locationId,adminId]);
    await c.query("INSERT INTO performance.workspaces(location_id,state) VALUES($1,$2::jsonb)",[locationId,JSON.stringify(s)]);
    return {locationId};
  });
}
