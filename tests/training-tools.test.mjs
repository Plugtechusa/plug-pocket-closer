import test from "node:test";
import assert from "node:assert/strict";
import {OBJECTIONS,DIFFICULTIES,makeDrill} from "../src/data/objections.js";
import {composeDemoScript} from "../src/data/scriptGenerator.js";
import {validateToolRequest,makeToolPayload,validateToolResult} from "../server/performance/training-tools.mjs";
import {randomUUID} from "node:crypto";
test("all objection levels have plausible, balanced alternatives and stable feedback after shuffle",()=>{
 assert.equal(OBJECTIONS.length,18);
 for(const level of DIFFICULTIES){
  const a=makeDrill(level,()=>0),b=makeDrill(level,()=>0.99);
  assert.equal(a.length,6);assert.notDeepEqual(a.map(x=>x.id),b.map(x=>x.id));
  for(const item of a){
   assert.equal(item.choices.length,4);assert.equal(item.choices.filter(c=>c.index===item.correct).length,1);
   assert.ok(item.choices.every(c=>c.feedback&&c.text===item.options[c.index]));
   const lengths=item.options.map(t=>t.length);
   assert.ok(Math.max(...lengths)/Math.min(...lengths)<2.1,item.id);
  }
 }
 assert.ok(OBJECTIONS.filter(q=>q.options[q.correct].length===Math.max(...q.options.map(t=>t.length))).length<=9);
});
test("demo script responds to description, goal, channel, and shorter request",()=>{
 const input={description:"Call customers who bought a Honda Accord three years ago and see if they will upgrade",channel:"phone",goal:"auto",tone:"conversational"};
 const p=composeDemoScript(input);assert.match(p.script,/Honda Accord/);assert.match(p.script,/three years ago/);assert.equal(p.goal,"prospect");
 const email=composeDemoScript({...input,channel:"email"});assert.match(email.script,/^Subject:/);
 const short=composeDemoScript({...input,short:true});assert.ok(short.script.length<p.script.length);
 const trade=composeDemoScript({...input,description:"Trade-in on a Toyota Camry",goal:"auto"});assert.match(trade.script,/Toyota Camry/);assert.equal(trade.goal,"trade");
});
test("strict model payload and evidence validation",()=>{
 const b=validateToolRequest({action:"script",requestId:randomUUID(),description:"Follow up with a customer",goal:"auto",channel:"phone",tone:"conversational",refinement:"",short:false,previous:""});
 assert.equal(makeToolPayload(b).store,false);assert.equal(makeToolPayload(b).text.format.strict,true);
 assert.throws(()=>validateToolRequest({...b,userId:"other"}),/Invalid/);
 assert.throws(()=>validateToolResult(b,{title:"X",script:"",coachTip:"X"}),/Invalid/);
 const o=validateToolRequest({action:"objection",requestId:randomUUID(),objectionId:"obj_1",response:"What is your concern?"});
 const value={criteria:[0,1,2,3].map(index=>({index,score:2,evidence:"invented",feedback:"Good."})),summary:"Summary",nextLine:"Try this.",practiceFocus:"Practice."};
 assert.throws(()=>validateToolResult(o,value),/evidence/);
 assert.equal(validateToolResult(o,{...value,criteria:value.criteria.map(c=>({...c,evidence:"What is your concern?",score:1}))}).score,50);
});
