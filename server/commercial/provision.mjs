import {randomUUID} from "node:crypto";
import {emptyWorkspace} from "../../src/performance/domain.js";
import {transaction,one} from "../performance/store.mjs";
import {uuid} from "../performance/coach.mjs";
// Operator-only. Verify the manager's authenticated email/UUID and dealership
// ownership out of band. Never exposed to self-service or browser.
export async function provisionPilot(pool,{locationId=randomUUID(),adminId,adminName,name}){
 if(!uuid(locationId)||!uuid(adminId)||typeof name!=="string"||!name.trim()||name.length>100||typeof adminName!=="string"||!adminName.trim()||adminName.length>100)throw Error("Invalid pilot details.");
 return transaction(pool,async c=>{
  if(await one(c,"SELECT id FROM dealership.locations WHERE id=$1",[locationId]))throw Error("Location exists.");
  await c.query("INSERT INTO dealership.locations(id,name) VALUES($1,$2)",[locationId,name.trim()]);
  await c.query("INSERT INTO dealership.members(location_id,user_id,role,active) VALUES($1,$2,'manager',true)",[locationId,adminId]);
  const s=emptyWorkspace(locationId,name.trim());s.members.push({id:adminId,name:adminName.trim(),role:"admin",title:"GM",active:true,teamIds:[]});
  await c.query("INSERT INTO performance.workspaces(location_id,state) VALUES($1,$2::jsonb)",[locationId,JSON.stringify(s)]);
  return {locationId};
 });
}
