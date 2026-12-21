import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {ADAPTIVE_BANK,OBJECTION_TRACKS,OBJECTION_SKILLS,adaptiveProfile,advanceAdaptive,nextAdaptiveCase,visibleAdaptiveChallenge,answerAdaptiveChallenge} from "../src/data/adaptiveObjections.js";
import {adaptiveCommand,applyCommand,workspaceView,taskStatus} from "../src/performance/domain.js";
import {seedDemo} from "../src/performance/demo.js";
import {adaptivePayload,validateAdaptiveCase,validateToolRequest} from "../server/performance/training-tools.mjs";
const now=new Date().toISOString(),ctx={now,id:randomUUID};
const actor="demo-marcus",manager="demo-new-manager";
const spec={type:"adaptive.start",difficulty:"adaptive",focus:"auto",track:"universal",make:"",taskId:null};
const answer=(state,uid,correct=true)=>{const c=state.objectionProgress.find(x=>x.userId===uid).active;const q=c.stage===1&&!c.previousCorrect&&c.caseData.recovery?c.caseData.recovery:c.caseData.stages[c.stage];const selected=q.order.indexOf(correct?q.correct:(q.correct+1)%4);return adaptiveCommand(state,uid,{type:"adaptive.answer",challengeId:c.id,stage:c.stage,selected},ctx)};
test("36 approved situations, balanced choices and several candidates at all levels for each track",()=>{
 assert.equal(ADAPTIVE_BANK.length,36);
 for(const track of Object.keys(OBJECTION_TRACKS))for(const level of ["beginner","intermediate","advanced"]){
  assert.ok(ADAPTIVE_BANK.filter(x=>x.difficulty===level&&x.tracks.includes(track)).length>=4,track+level);
  const c=nextAdaptiveCase(null,{difficulty:level,track});assert.equal(c.level,level);assert.equal(c.track,track);
  assert.equal(c.stages.length,2);assert.ok(c.recovery);
 }
 for(const q of ADAPTIVE_BANK){assert.ok(OBJECTION_SKILLS[q.skill]);assert.equal(q.options.length,4);assert.equal(q.reasons.length,4);assert.ok(q.correct>=0&&q.correct<4);const a=q.options.map(x=>x.length);assert.ok(Math.max(...a)/Math.min(...a)<2.5,q.id);}
});
test("answers hidden before submission; follow-up branches respond to first answer",()=>{
 const c={id:randomUUID(),stage:0,hits:0,caseData:nextAdaptiveCase(null),done:false};
 const pub=visibleAdaptiveChallenge(c);assert.equal(pub.choices.length,4);assert.ok(!JSON.stringify(pub).includes('"correct"'));assert.ok(!JSON.stringify(pub).includes('"reasons"'));
 const best=c.caseData.stages[0].order.indexOf(c.caseData.stages[0].correct);
 const a=answerAdaptiveChallenge(c,best),b=answerAdaptiveChallenge(c,(best+1)%4);
 assert.equal(a.feedback.correct,true);assert.equal(b.feedback.correct,false);
 assert.notEqual(visibleAdaptiveChallenge(a.next).objection,visibleAdaptiveChallenge(b.next).objection);
});
test("adaptive progression, no immediate repetition and targeted skill",()=>{
 let p=null,seen=new Set();
 for(let i=0;i<3;i++){
  const base=nextAdaptiveCase(p);assert.ok(!seen.has(base.baseId));seen.add(base.baseId);
  p=advanceAdaptive(p,{id:String(i),level:base.level,adaptive:true,score:100,skill:base.skill,baseId:base.baseId,at:now});
 }
 assert.equal(p.level,"intermediate");
 for(let i=0;i<2;i++)p=advanceAdaptive(p,{id:"miss"+i,level:"intermediate",adaptive:true,score:0,skill:"payment",baseId:"obj_7",at:now});
 assert.equal(p.level,"beginner");assert.equal(adaptiveProfile(p).recommendation,"payment");
 assert.equal(nextAdaptiveCase(p,{focus:"trade",track:"used"}).skill,"trade");
});
test("assignment scope, server-derived score, replay prevention, completion, manager privacy and Academy access",()=>{
 let state=seedDemo();
 state=applyCommand(state,manager,{type:"task.create",taskType:"Objection drill",title:"Practice payment",description:"",skill:"objections",assignees:[actor],dueDate:now.slice(0,10),repeat:"once",segment:"new",make:"",objectionFocus:"payment"},ctx).state;
 const task=state.tasks.at(-1);
 assert.throws(()=>applyCommand(state,actor,{type:"task.complete",taskId:task.id},ctx),/scored/);
 assert.throws(()=>adaptiveCommand(state,"demo-david",{...spec,taskId:task.id},ctx),/assignment unavailable/i);
 assert.throws(()=>adaptiveCommand(state,actor,{...spec,taskId:task.id},{...ctx,academyOnly:true}),/assignment unavailable/i);
 let start=adaptiveCommand(state,actor,{...spec,taskId:task.id},ctx);state=start.state;
 assert.equal(start.result.challenge.track,"new");assert.equal(start.result.challenge.skill,"payment");
 const challengeId=start.result.challenge.id;
 let result=answer(state,actor,true);state=result.state;
 assert.throws(()=>adaptiveCommand(state,actor,{type:"adaptive.answer",challengeId,stage:0,selected:0},ctx),/answered/);
 result=answer(state,actor,false);state=result.state;
 assert.equal(result.result.summary.score,50);assert.ok(taskStatus(state,task,actor,now.slice(0,10)).complete);
 assert.equal(workspaceView(state,manager,now).objectionProfiles.find(p=>p.userId===actor).average,50);
 assert.ok(!workspaceView(state,"demo-used-manager",now).objectionProfiles.some(p=>p.userId===actor));
 assert.ok(!JSON.stringify(workspaceView(state,manager,now)).includes("caseData"));
 assert.throws(()=>adaptiveCommand(state,actor,{...spec,taskId:task.id},ctx),/already complete/);
 assert.throws(()=>adaptiveCommand(state,actor,{...spec,track:"manufacturer",make:"Toyota"},ctx),/configured/);
 assert.throws(()=>adaptiveCommand(state,actor,{...spec,track:"used"},{...ctx,academyOnly:true}),/universal/);
});
test("AI generation is private, strict and rejects malformed or unbalanced stages",()=>{
 const base=nextAdaptiveCase(null),pay=adaptivePayload(base);assert.equal(pay.store,false);assert.equal(pay.text.format.strict,true);
 const value={context:base.context,stages:base.stages.map(({order,...q})=>q)};
 const generated=validateAdaptiveCase(value,base);assert.equal(generated.source,"ai");assert.equal(generated.recovery,null);
 assert.throws(()=>validateAdaptiveCase({...value,stages:[{...value.stages[0],correct:7},value.stages[1]]},base),/Invalid/);
 assert.throws(()=>validateToolRequest({action:"adaptive.answer",challengeId:randomUUID(),stage:0,selected:2,score:100}),/Invalid/);
});
