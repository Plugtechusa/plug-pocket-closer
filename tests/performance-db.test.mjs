import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "../server/performance/node_modules/@electric-sql/pglite/dist/index.js";
import {listLocations,provisionWorkspace,mutateWorkspace,redeemInvite,viewWorkspace} from "../server/performance/store.mjs";
import {createAiService} from "../server/performance/ai-service.mjs";
import {LIVE_BANK} from "../server/performance/bank.mjs";
test("PostgreSQL workspace, invitations, license/seat checks, cross-rooftop privacy and recorded roleplay",async()=>{
 const db=new PGlite();
 // PGlite is actual single-process PostgreSQL WASM; adapt its result shape to
 // the pg Pool/Client interface. Real networked PostgreSQL concurrency is
 // intentionally a separate staging acceptance test.
 const connection={query:async(sql,params=[])=>{const r=await db.query(sql,params);return {...r,rowCount:r.affectedRows??r.rows.length};},release(){}};
 const pool={query:connection.query,connect:async()=>connection};
 try{
  await db.exec(await readFile(new URL("../server/dealership_entitlements.sql",import.meta.url),"utf8"));
  await db.exec(await readFile(new URL("../server/performance/schema.sql",import.meta.url),"utf8"));
  const locationId=randomUUID(),adminId=randomUUID(),repId=randomUUID(),otherId=randomUUID(),otherAdmin=randomUUID();
  for(const [id,name,ref] of [[locationId,"First dealership","sub_first"],[otherId,"Other dealership","sub_other"]]){
    await pool.query("INSERT INTO dealership.locations(id,name) VALUES($1,$2)",[id,name]);
    await pool.query("INSERT INTO dealership.performance_licenses(location_id,tier_id,capacity,starts_at,ends_at,status,billing_subscription_ref) VALUES($1,'independent',10,now()-interval '1 day',now()+interval '31 days','active',$2)",[id,ref]);
  }
  await provisionWorkspace(pool,{locationId,adminId,adminName:"Owner",name:"First dealership"});
  await provisionWorkspace(pool,{locationId:otherId,adminId:otherAdmin,adminName:"Other owner",name:"Other dealership"});
  assert.equal((await listLocations(pool,adminId)).length,1);
  await assert.rejects(viewWorkspace(pool,adminId,otherId),/active Performance/);
  let out=await mutateWorkspace(pool,adminId,locationId,{type:"team.create",name:"Used Car",segment:"used"});
  const teamId=out.view.teams[0].id;
  out=await mutateWorkspace(pool,adminId,locationId,{type:"member.invite",name:"Rep",email:"rep@example.test",role:"rep",teamIds:[teamId]});
  const code=out.result.invitationCode;
  await assert.rejects(redeemInvite(pool,{id:repId,email:"wrong@example.test"},code),/email/);
  await redeemInvite(pool,{id:repId,email:"rep@example.test"},code);
  assert.equal((await listLocations(pool,repId)).length,1);
  await assert.rejects(redeemInvite(pool,{id:repId,email:"rep@example.test"},code),/unavailable/);
  await assert.rejects(mutateWorkspace(pool,repId,locationId,{type:"team.create",name:"Unauthorized",segment:"used"}),/General manager/);
  out=await mutateWorkspace(pool,adminId,locationId,{type:"task.create",title:"Discovery",description:"",skill:"discovery",taskType:"Knowledge check",assignees:[repId],repeat:"once",dueDate:new Date().toISOString().slice(0,10)});
  let taskId=out.view.tasks[0].id;
  out=await mutateWorkspace(pool,repId,locationId,{type:"assessment.start",skill:"discovery",taskId});
  const challenge=out.result.challenge;
  assert.ok(challenge.questions.every(q=>q.correct===undefined));
  out=await mutateWorkspace(pool,repId,locationId,{type:"assessment.submit",challengeId:challenge.id,answers:challenge.questions.map(q=>LIVE_BANK.find(x=>x.id===q.id).correct)});
  assert.equal(out.result.assessment.score,100);assert.equal(out.view.profiles[0].skills.find(x=>x.id==="discovery").knowledge,100);
  out=await mutateWorkspace(pool,adminId,locationId,{type:"task.create",title:"Discovery roleplay",description:"",skill:"discovery",taskType:"Roleplay",moduleId:4,assignees:[repId],repeat:"once",dueDate:new Date().toISOString().slice(0,10)});
  taskId=out.view.tasks.find(x=>x.type==="Roleplay").id;
  const scenario={id:4,title:"Buyer",setup:"Needs reliability",prospectPersonality:"Curious",lesson:"Ask questions",objections:[],successCriteria:["Ask discovery question"]};
  let calls=0;
  const ai=createAiService({pool,catalog:new Map([[4,scenario]]),key:"mock-only",enabled:true,budgetMicro:1000000,modelCall:async body=>{
    calls++;const grade=body.text.format.name==="coach_grade";
    return {value:grade?{criteria:[{index:0,score:2,evidence:"What do you need?",feedback:"Asked clearly."}],summary:"Good discovery.",nextLine:"What matters most?",practiceFocus:"Ask implication questions."}:{reply:"I need reliable transportation.",outcome:"ongoing"},input:100,output:100,cost:750};
  }});
  const start={action:"start",requestId:randomUUID(),moduleId:4,difficulty:"standard",segment:"universal",make:"",taskId};
  const session=await ai(repId,locationId,start);
  assert.equal((await ai(repId,locationId,start)).sessionId,session.sessionId);assert.equal(calls,1);
  await assert.rejects(ai(otherAdmin,otherId,{action:"turn",requestId:randomUUID(),sessionId:session.sessionId,message:"Other"}),/Salesperson/);
  await ai(repId,locationId,{action:"turn",requestId:randomUUID(),sessionId:session.sessionId,message:"What do you need?"});
  const gradeReq={action:"grade",requestId:randomUUID(),sessionId:session.sessionId};
  const report=await ai(repId,locationId,gradeReq);assert.equal(report.report.score,100);
  await ai(repId,locationId,gradeReq);assert.equal(calls,3);
  const managerView=await viewWorkspace(pool,adminId,locationId);
  assert.equal(managerView.assessments.filter(a=>a.source==="roleplay").length,1);
  assert.ok(managerView.completions.some(t=>t.taskId===taskId));
  assert.ok(!JSON.stringify(managerView).includes("What do you need?"));
  await mutateWorkspace(pool,adminId,locationId,{type:"member.deactivate",memberId:repId});
  await assert.rejects(viewWorkspace(pool,repId,locationId),/active Performance/);
  assert.equal((await pool.query("SELECT count(*)::int AS count FROM dealership.performance_seats WHERE location_id=$1",[locationId])).rows[0].count,0);
 }finally{await db.close();}
});
