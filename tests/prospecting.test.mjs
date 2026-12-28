import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {seedDemo} from "../src/performance/demo.js";
import {applyCommand,workspaceView} from "../src/performance/domain.js";
import {emptyCounts,DEFAULT_TARGETS,dailyProgress,coachingFocus,prospectingSummary,PROSPECTING_LESSONS} from "../src/performance/prospecting.js";
import {composeDemoScript} from "../src/data/scriptGenerator.js";
import {validateToolRequest,makeToolPayload} from "../server/performance/training-tools.mjs";
const now="2026-12-27T18:00:00.000Z",day="2026-12-27",ctx={now,id:randomUUID};
const run=(s,actor,cmd)=>applyCommand(s,actor,cmd,ctx).state;
const view=(s,actor)=>workspaceView(s,actor,now).prospecting;
const report=(counts={})=>({type:"prospecting.report",day,counts:{...emptyCounts(),...counts}});
test("numeric reports are self-reported, correctable and restricted by team and account",()=>{
 let s=seedDemo();
 s=run(s,"demo-marcus",report({outboundCalls:20,posts:2}));
 s=run(s,"demo-marcus",report({outboundCalls:22,posts:1,sold:1}));
 assert.equal(view(s,"demo-marcus").reports.length,1);
 assert.equal(view(s,"demo-marcus").reports[0].counts.outboundCalls,22);
 assert.equal(view(s,"demo-gm").reports[0].source,"self-reported");
 assert.equal(view(s,"demo-new-manager").reports.length,1);
 assert.equal(view(s,"demo-used-manager").reports.length,0);
 assert.equal(view(s,"demo-jessica").reports.length,0);
 assert.throws(()=>run(s,"demo-gm",report()),/access/);
 assert.throws(()=>run(s,"demo-marcus",{...report(),userId:"demo-jessica"}));
 assert.throws(()=>run(s,"demo-marcus",report({customerName:"Name"})));
 assert.throws(()=>run(s,"demo-marcus",report({sold:-1})));
 assert.throws(()=>run(s,"demo-marcus",report({sold:1.5})));
 assert.throws(()=>run(s,"demo-marcus",{...report(),day:"2026-02-30"}));
 assert.throws(()=>run(s,"demo-marcus",{...report(),day:"2026-01-01"}));
});
test("manager targets are scoped; a salesperson cannot overwrite assigned targets; income goals stay private",()=>{
 let s=seedDemo();
 const command={type:"prospecting.targets",userId:"demo-marcus",targets:{...DEFAULT_TARGETS,outboundCalls:25}};
 assert.throws(()=>run(s,"demo-used-manager",command),/access/);
 assert.throws(()=>run(s,"demo-jessica",command),/access/);
 s=run(s,"demo-new-manager",command);
 assert.equal(view(s,"demo-marcus").targets[0].targets.outboundCalls,25);
 assert.throws(()=>run(s,"demo-marcus",{...command,targets:DEFAULT_TARGETS}),/manager assigned/);
 s=run(s,"demo-marcus",{type:"prospecting.goals",month:"2026-12",sales:15,income:8500});
 assert.equal(view(s,"demo-marcus").goals[0].income,8500);
 assert.deepEqual(view(s,"demo-new-manager").goals,[]);
 assert.deepEqual(view(s,"demo-gm").goals,[]);
});
test("capped progress excludes disabled targets and coaching is grounded in actual saved reports",()=>{
 const counts={...emptyCounts(),outboundCalls:100,followups:0};
 const progress=dailyProgress(counts,{outboundCalls:20,followups:10,posts:0});
 assert.deepEqual(progress,{completed:1,total:2,percent:50});
 assert.match(coachingFocus(null,DEFAULT_TARGETS).title,/check-in/);
 assert.match(coachingFocus({counts:emptyCounts()},DEFAULT_TARGETS).title,/conversations/);
 const summary=prospectingSummary([{userId:"a",day,counts}], "a", "2026-12-20",day);
 assert.equal(summary.days,1);assert.equal(summary.totals.outboundCalls,100);
 assert.equal(prospectingSummary([], "a","2026-12-20",day).days,0);
});
test("digital marketing previews produce actual content and remain on the existing usage-controlled script route",()=>{
 for(const [goal,channel,expected] of [
 ["walkaround","video",/Honda Accord/],["calendar","calendar",/Sunday/],
 ["social","instagram",/Message/],["brand","facebook",/Your Name/],
 ["referral","phone",/introduction/],["reactivation","text",/priorities/]]){
  const input={description:"Create content for a Honda Accord",goal,channel,tone:"professional",short:false,refinement:"",previous:""};
  const generated=composeDemoScript(input);assert.match(generated.script,expected);
  const b=validateToolRequest({action:"script",requestId:randomUUID(),...input});
  const payload=makeToolPayload(b);assert.equal(payload.store,false);assert.equal(payload.text.format.strict,true);
 }
 assert.ok(PROSPECTING_LESSONS.length>=6);
});
