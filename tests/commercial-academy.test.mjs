import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "../server/performance/node_modules/@electric-sql/pglite/dist/index.js";
import {provisionPilot} from "../server/commercial/provision.mjs";
import {academyCommand} from "../server/commercial/academy.mjs";
import {BANK} from "../server/commercial/academy-bank.mjs";
import {createAiService} from "../server/performance/ai-service.mjs";
import {mutateWorkspace,listLocations} from "../server/performance/store.mjs";
test("Academy paid invitation, private sequential assessments, AI access, graduation and separate Performance seat",async()=>{
 const db=new PGlite(),conn={query:async(q,p=[])=>{const r=await db.query(q,p);return {...r,rowCount:r.affectedRows??r.rows.length}},release(){}},pool={query:conn.query,connect:async()=>conn};
 try{
  for(const n of ["dealership_entitlements.sql","performance/schema.sql","commercial/schema.sql"])await db.exec(await readFile(new URL("../server/"+n,import.meta.url),"utf8"));
  const gm={id:randomUUID(),email:"gm@example.test"},rep={id:randomUUID(),email:"rep@example.test"},other={id:randomUUID(),email:"other@example.test"};
  const {locationId}=await provisionPilot(pool,{adminId:gm.id,adminName:"GM",name:"Pilot"});
  const enrollmentId=randomUUID();
  await pool.query("INSERT INTO dealership.academy_enrollments(id,location_id,paid_cents,billing_line_ref) VALUES($1,$2,29900,'pilot_test_verified_credit')",[enrollmentId,locationId]);
  const action=(user,action,fields={})=>academyCommand(pool,user,{action,...fields});
  await assert.rejects(action(rep,"invite",{locationId,enrollmentId,email:rep.email,name:"Rep"}),/GM\/GSM/);
  const {code}=await action(gm,"invite",{locationId,enrollmentId,email:rep.email,name:"Test trainee"});
  await assert.rejects(action(other,"redeem",{code}),/email/);
  assert.equal((await action(rep,"redeem",{code})).enrollmentId,enrollmentId);
  await assert.rejects(action(rep,"redeem",{code}),/unavailable/);
  assert.equal((await listLocations(pool,rep.id)).length,0,"Academy credit must not allocate Performance seat");
  await assert.rejects(action(other,"view",{enrollmentId}),/enrollment/);
  await assert.rejects(action(rep,"start",{enrollmentId,moduleId:2}),/prior modules/);
  await action(rep,"orientation",{enrollmentId});
  const scenario={id:1,title:"Buyer",setup:"Needs reliability",prospectPersonality:"Curious",lesson:"Ask open ended questions",objections:[],successCriteria:["Ask discovery question"]};
  const ai=createAiService({pool,catalog:new Map([[1,scenario]]),key:"mock",enabled:true,budgetMicro:1000000,modelCall:async payload=>({value:payload.text.format.name==="coach_grade"?{criteria:[{index:0,score:2,evidence:"How can I help?",feedback:"Clear question."}],summary:"Nice.",nextLine:"What matters most?",practiceFocus:"Practice active listening."}:{reply:"I'm interested in a reliable car.",outcome:"ongoing"},input:100,output:100,cost:750})});
  const start={action:"start",requestId:randomUUID(),moduleId:1,difficulty:"standard",segment:"universal",make:"",taskId:null};
  await assert.rejects(ai(rep.id,locationId,{...start,segment:"used"}),/requires Performance/);
  const session=await ai(rep.id,locationId,start);
  await ai(rep.id,locationId,{action:"turn",requestId:randomUUID(),sessionId:session.sessionId,message:"How can I help?"});
  const report=await ai(rep.id,locationId,{action:"grade",requestId:randomUUID(),sessionId:session.sessionId});assert.equal(report.report.score,100);
  for(let moduleId=1;moduleId<=18;moduleId++){
   const {challenge}=await action(rep,"start",{enrollmentId,moduleId});
   assert.ok(challenge.questions.every(q=>q.correct===undefined));
   const answers=challenge.questions.map((q,i)=>q.options.indexOf(BANK[moduleId][i].options[0]));
   const out=await action(rep,"submit",{enrollmentId,challengeId:challenge.id,answers,score:0});assert.equal(out.score,100);
   await assert.rejects(action(rep,"submit",{enrollmentId,challengeId:challenge.id,answers}),/already submitted/);
  }
  assert.equal((await action(gm,"manager",{locationId})).enrollments[0].completed,19);
  await assert.rejects(action(rep,"graduate",{locationId,enrollmentId}),/GM\/GSM/);
  await action(gm,"graduate",{locationId,enrollmentId});assert.ok((await action(rep,"view",{enrollmentId})).enrollment.graduated_at);
  await assert.rejects(ai(rep.id,locationId,{...start,requestId:randomUUID()}),/active Academy enrollment/);
  await pool.query("INSERT INTO dealership.performance_licenses(location_id,tier_id,capacity,starts_at,ends_at,status,billing_subscription_ref) VALUES($1,'independent',10,now()-interval '1 day',now()+interval '30 days','active','sub_pilot')",[locationId]);
  const t=await mutateWorkspace(pool,gm.id,locationId,{type:"team.create",name:"New Car",segment:"new"});
  await action(gm,"activatePerformance",{locationId,enrollmentId,teamId:t.view.teams[0].id});
  assert.equal((await listLocations(pool,rep.id)).length,1);
 }finally{await db.close();}
});
