import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "../server/performance/node_modules/@electric-sql/pglite/dist/index.js";
import {listLocations,provisionWorkspace,mutateWorkspace,redeemInvite,viewWorkspace} from "../server/performance/store.mjs";
import {createTrainingToolService} from "../server/performance/training-tools.mjs";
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
  let toolCalls=0;
  const tools=createTrainingToolService({pool,key:"mock-only",enabled:true,budgetMicro:1000000,modelCall:async()=>{toolCalls++;return {value:{title:"Follow up",script:"What matters most to you?",coachTip:"Listen."},cost:750,input:100,output:100};}});
  const disabled=createTrainingToolService({pool,enabled:false,modelCall:async()=>{throw Error("Unexpected paid call");}});
  const draft=(await disabled(repId,locationId,{action:"save",title:"Private draft",body:"Practice listening"})).drafts[0];
  assert.equal((await disabled(adminId,locationId,{action:"list"})).drafts.length,0);
  assert.ok(!JSON.stringify(await viewWorkspace(pool,adminId,locationId)).includes("Private draft"));
  await assert.rejects(disabled(adminId,locationId,{action:"delete",id:draft.id}),/unavailable/);
  await assert.rejects(disabled(repId,otherId,{action:"list"}),/requires/);
  const scriptReq={action:"script",requestId:randomUUID(),description:"Follow up with a customer",goal:"auto",channel:"phone",tone:"conversational",refinement:"",short:false,previous:""};
  await assert.rejects(disabled(repId,locationId,scriptReq),/not enabled/);
  const script=await tools(repId,locationId,scriptReq);assert.equal(script.script,"What matters most to you?");
  assert.deepEqual(await tools(repId,locationId,scriptReq),script);assert.equal(toolCalls,1);
  await assert.rejects(tools(repId,locationId,{...scriptReq,description:"Different description"}),/already used/);
  assert.equal((await pool.query("SELECT count(*)::int AS n FROM performance.ai_requests WHERE action='script'")).rows[0].n,1);
  // Curated adaptive sessions persist only server-scored outcomes and reveal
  // no answer keys in workspace or active-challenge responses.
  const adaptiveReq={action:"adaptive.start",difficulty:"adaptive",focus:"auto",track:"universal",make:"",taskId:null};
  const open=await disabled(repId,locationId,adaptiveReq);assert.equal(open.challenge.choices.length,4);assert.ok(!JSON.stringify(open).includes('"correct"'));
  assert.equal((await disabled(repId,locationId,{action:"adaptive.profile"})).challenge.id,open.challenge.id);
  await assert.rejects(disabled(adminId,locationId,{action:"adaptive.answer",challengeId:open.challenge.id,stage:0,selected:0}),/expired/);
  let turn=await disabled(repId,locationId,{action:"adaptive.answer",challengeId:open.challenge.id,stage:0,selected:0});assert.equal(turn.challenge.stage,1);
  await assert.rejects(disabled(repId,locationId,{action:"adaptive.answer",challengeId:open.challenge.id,stage:0,selected:0}),/answered/);
  turn=await disabled(repId,locationId,{action:"adaptive.answer",challengeId:open.challenge.id,stage:1,selected:0});
  assert.ok([0,50,100].includes(turn.summary.score));assert.equal(turn.profile.completed,1);
  assert.equal((await viewWorkspace(pool,adminId,locationId)).objectionProfiles.find(p=>p.userId===repId).completed,1);
  let generatedCalls=0;
  const generator=createTrainingToolService({pool,key:"mock-only",enabled:true,budgetMicro:1000000,modelCall:async payload=>{
    generatedCalls++;const ref=JSON.parse(payload.input);return {value:{context:"Fictional buyer has a question about the written dealership offer.",stages:ref.example},cost:750,input:100,output:100};
  }});
  const genReq={...adaptiveReq,action:"adaptive.generate",requestId:randomUUID()};
  await assert.rejects(disabled(repId,locationId,genReq),/not enabled/);
  const gen=await generator(repId,locationId,genReq);assert.equal(gen.challenge.source,"ai");assert.ok(!JSON.stringify(gen).includes('"correct"'));
  assert.equal((await generator(repId,locationId,genReq)).challenge.id,gen.challenge.id);assert.equal(generatedCalls,1);
  assert.equal((await pool.query("SELECT count(*)::int AS n FROM performance.ai_requests WHERE action='objection'")).rows[0].n,1);
  const today=new Date().toISOString().slice(0,10);
  await mutateWorkspace(pool,repId,locationId,{type:"daily.start",day:today});
  const {emptyCounts}=await import("../src/performance/prospecting.js");
  await mutateWorkspace(pool,repId,locationId,{type:"prospecting.report",day:today,counts:{...emptyCounts(),outboundCalls:12}});
  await mutateWorkspace(pool,repId,locationId,{type:"daily.remember",focus:"prospecting",blocker:"confidence",commitment:"outreach"});
  await mutateWorkspace(pool,repId,locationId,{type:"daily.reflect",day:today,blocker:"confidence",commitment:"outreach",share:true});
  let personalCalls=0;
  const personal=createTrainingToolService({pool,key:"mock-only",enabled:true,budgetMicro:1000000,modelCall:async payload=>{
    personalCalls++;const data=JSON.parse(payload.input);assert.equal(data.context.today.outboundCalls,12);assert.equal(data.context.developmentMemory.focus,"prospecting");
    assert.ok(!payload.input.includes(repId));assert.equal(payload.store,false);
    return {value:{reply:"Review the stated totals.",updates:[{key:"outboundCalls",count:20}],focus:"prospecting",blocker:"confidence",commitment:"outreach"},cost:750,input:100,output:100};
  }});
  assert.deepEqual(await disabled(repId,locationId,{action:"personal.status"}),{enabled:false});
  await assert.rejects(personal(adminId,locationId,{action:"personal.status"}),/licensed salesperson/);
  const request={action:"personal.chat",requestId:randomUUID(),date:today,message:"20 outbound calls",history:[],mode:"checkin"};
  await assert.rejects(disabled(repId,locationId,request),/not enabled/);
  await assert.rejects(personal(repId,otherId,request),/requires/);
  await assert.rejects(personal(adminId,locationId,request),/licensed salesperson/);
  const proposed=await personal(repId,locationId,request);assert.deepEqual(proposed.updates,[{key:"outboundCalls",count:20}]);
  assert.deepEqual(await personal(repId,locationId,request),proposed);assert.equal(personalCalls,1);
  assert.equal((await viewWorkspace(pool,repId,locationId)).prospecting.reports[0].counts.outboundCalls,12);
  const saved=await mutateWorkspace(pool,repId,locationId,{type:"daily.confirmActivity",day:today,updates:proposed.updates});
  assert.equal(saved.view.prospecting.reports[0].counts.outboundCalls,20);
  const shared=(await viewWorkspace(pool,adminId,locationId)).dailyCoach;assert.equal(shared.shared[0].commitment,"outreach");assert.equal(shared.memory,null);assert.ok(!JSON.stringify(shared).includes("confidence"));
  assert.equal((await pool.query("SELECT count(*)::int AS n FROM performance.ai_requests WHERE action='personal'")).rows[0].n,1);
  const ledger=(await pool.query("SELECT response,request_hash FROM performance.ai_requests WHERE action='personal'")).rows[0];
  assert.ok(!JSON.stringify(ledger).includes("20 outbound calls"));
  const capped=createTrainingToolService({pool,key:"mock-only",enabled:true,budgetMicro:60000,modelCall:async()=>{throw Error("Must not call");}});
  await assert.rejects(capped(repId,locationId,{...request,requestId:randomUUID()}),/limit reached/);
  await pool.query("UPDATE performance.ai_requests SET created_at=now()-interval '2 minutes' WHERE user_id=$1",[repId]);
  await assert.rejects(capped(repId,locationId,{...request,requestId:randomUUID()}),/budget reached/);
  await mutateWorkspace(pool,adminId,locationId,{type:"member.deactivate",memberId:repId});
  await assert.rejects(disabled(repId,locationId,{action:"list"}),/requires/);
  await assert.rejects(viewWorkspace(pool,repId,locationId),/active Performance/);
  assert.equal((await pool.query("SELECT count(*)::int AS count FROM dealership.performance_seats WHERE location_id=$1",[locationId])).rows[0].count,0);
 }finally{await db.close();}
});
