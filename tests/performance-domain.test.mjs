import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {seedDemo} from "../src/performance/demo.js";
import {applyCommand,workspaceView,skillProfile,recordRoleplay,approvedGrounding,taskStatus,acceptInvitation} from "../src/performance/domain.js";
import {QUESTION_BANK} from "../src/performance/learning.js";
const now=new Date().toISOString(),ctx={now,id:randomUUID,inviteSecret:()=>({code:"test-invite",hash:"test-hash"})};
const command=(s,a,c)=>applyCommand(s,a,c,ctx);
test("GM sees all four reps, managers only assigned team, salesperson only own metrics/private messages",()=>{
 const s=seedDemo(),gm=workspaceView(s,"demo-gm",now),newMgr=workspaceView(s,"demo-new-manager",now),rep=workspaceView(s,"demo-marcus",now),used=workspaceView(s,"demo-anthony",now);
 assert.equal(gm.profiles.length,4);assert.equal(newMgr.profiles.length,2);assert.equal(rep.profiles.length,1);
 assert.ok(!newMgr.posts.some(p=>p.channel==="coaching"));assert.ok(!rep.posts.some(p=>p.id==="post-2"));assert.ok(used.posts.some(p=>p.id==="post-3"));
 assert.ok(!rep.scripts.some(p=>p.status==="draft"));assert.ok(!newMgr.assessments.some(p=>p.userId==="demo-david"));
});
test("role enforcement blocks rep inviting, manager reassigning admin, cross-team assignment and coaching",()=>{
 const s=seedDemo();
 assert.throws(()=>command(s,"demo-marcus",{type:"member.invite",name:"Test",email:"test@example.test",role:"rep",teamIds:["team-new"]}),/Manager/);
 assert.throws(()=>command(s,"demo-new-manager",{type:"member.assign",memberId:"demo-david",teamIds:["team-new"]}),/General/);
 assert.throws(()=>command(s,"demo-new-manager",{type:"task.create",assignees:["demo-david"],taskType:"Training exercise",title:"Task",description:"",skill:"discovery",dueDate:now.slice(0,10),repeat:"once"}),/authorized/);
 assert.throws(()=>command(s,"demo-new-manager",{type:"post.create",channel:"coaching",recipientId:"demo-david",title:"No",body:"No"}),/recipient/);
 assert.throws(()=>command(s,"demo-marcus",{type:"post.reply",postId:"post-3",body:"No"}),/unavailable/);
});
test("invitation role/team scope and one-time email-specific acceptance",()=>{
 const initial=seedDemo();
 const out=command(initial,"demo-new-manager",{type:"member.invite",name:"New Rep",email:"rep@example.test",role:"rep",teamIds:["team-new"]});
 const inv=out.state.invites.at(-1);assert.equal(out.result.invitationCode,"test-invite");
 assert.ok(!JSON.stringify(workspaceView(out.state,"demo-new-manager",now)).includes("test-hash"));
 assert.throws(()=>acceptInvitation(out.state,{invitationId:inv.id,hash:inv.hash,userId:"new-rep",verifiedEmail:"wrong@example.test"},now),/email/);
 const accepted=acceptInvitation(out.state,{invitationId:inv.id,hash:inv.hash,userId:"new-rep",verifiedEmail:inv.email},now);
 assert.equal(accepted.member.role,"rep");assert.throws(()=>acceptInvitation(accepted.state,{invitationId:inv.id,hash:inv.hash,userId:"again",verifiedEmail:inv.email},now),/unavailable/);
});
test("private board replies and announcement acknowledgments persist; no unauthorized visibility",()=>{
 let s=seedDemo();
 s=command(s,"demo-anthony",{type:"post.reply",postId:"post-3",body:"I will review discovery."}).state;
 assert.equal(workspaceView(s,"demo-used-manager",now).posts.find(p=>p.id==="post-3").replies.length,1);
 assert.ok(!workspaceView(s,"demo-new-manager",now).posts.some(p=>p.id==="post-3"));
 s=command(s,"demo-jessica",{type:"post.ack",postId:"post-1"}).state;
 assert.ok(workspaceView(s,"demo-gm",now).posts.find(p=>p.id==="post-1").acknowledgedBy.includes("demo-jessica"));
});
test("recurring task completion does not alter skill score; roleplay requires verified evidence",()=>{
 let s=seedDemo(),before=skillProfile(s.assessments,"demo-anthony",now);
 s=command(s,"demo-anthony",{type:"task.complete",taskId:"task-4",note:"Checked in"}).state;
 let status=taskStatus(s,s.tasks.find(t=>t.id==="task-4"),"demo-anthony",now.slice(0,10));assert.equal(status.complete,true);
 assert.deepEqual(skillProfile(s.assessments,"demo-anthony",now),before);
 assert.throws(()=>command(s,"demo-david",{type:"task.complete",taskId:"task-1"}),/scored/);
});
test("knowledge assessment objectively grades answers, completes assigned task, refuses duplicate submission and forged score",()=>{
 let s=seedDemo(),a=command(s,"demo-anthony",{type:"assessment.start",skill:"discovery",taskId:"task-2"});
 const c=a.result.challenge;assert.equal(c.questions.length,3);assert.ok(c.questions.every(q=>q.correct===undefined));
 const answers=c.questions.map(q=>QUESTION_BANK.find(item=>item.id===q.id).correct);
 const out=command(a.state,"demo-anthony",{type:"assessment.submit",challengeId:c.id,answers,score:0});
 assert.equal(out.result.assessment.score,100);assert.ok(out.state.completions.some(x=>x.taskId==="task-2"&&x.userId==="demo-anthony"));
 assert.throws(()=>command(out.state,"demo-anthony",{type:"assessment.submit",challengeId:c.id,answers}),/already submitted/);
 assert.throws(()=>command(out.state,"demo-anthony",{type:"roleplay.record",score:100}),/Unknown/);
});
test("roleplay recording only through internal verified entry and score is not duplicated",()=>{
 let s=seedDemo();const evidence={id:"verified-1",moduleId:6,taskId:"task-1",score:80,summary:"Evidence based",details:{criteria:[]}};
 s=recordRoleplay(s,"demo-david",evidence,now);const n=s.assessments.length;
 s=recordRoleplay(s,"demo-david",evidence,now);assert.equal(s.assessments.length,n);assert.ok(s.completions.some(c=>c.taskId==="task-1"&&c.userId==="demo-david"));
});
test("playbook drafts are excluded from AI; edit revokes approval until reapproval",()=>{
 let s=seedDemo();assert.ok(!approvedGrounding(s,"demo-marcus","manufacturer","Ford").some(p=>p.id==="script-3"));
 assert.throws(()=>command(s,"demo-new-manager",{type:"script.approve",scriptId:"script-3"}),/verified source/);
 s=command(s,"demo-new-manager",{type:"script.save",scriptId:"script-3",title:"Verified policy",body:"Confirm the actual vehicle equipment from approved manufacturer documents.",category:"Product facts",segment:"manufacturer",make:"Ford",source:"Approved manufacturer document",teamId:"team-new"}).state;
 s=command(s,"demo-new-manager",{type:"script.approve",scriptId:"script-3"}).state;
 assert.ok(approvedGrounding(s,"demo-marcus","manufacturer","Ford").some(p=>p.id==="script-3"));
 assert.ok(!approvedGrounding(s,"demo-david","manufacturer","Ford").some(p=>p.id==="script-3"));
 assert.ok(!approvedGrounding(s,"demo-marcus","used","").some(p=>p.id==="script-3"));
});
test("missing competency evidence stays null and older evidence excluded",()=>{
 const p=skillProfile([{id:"old",userId:"x",skill:"closing",score:100,source:"roleplay",at:"2020-01-01T00:00:00Z"}],"x",now);
 assert.equal(p.composite,null);assert.equal(p.coverage,0);
});
test("calculated 30-day plans assign three skill-specific activities without duplicate monthly plans",()=>{
 let s=seedDemo();const cmd={type:"plan.generate",assignees:["demo-david","demo-anthony"],startDate:now.slice(0,10)};
 const out=command(s,"demo-used-manager",cmd);
 assert.equal(out.result.created,6);assert.equal(out.state.tasks.filter(t=>t.planKey).length,6);
 assert.throws(()=>command(out.state,"demo-used-manager",cmd),/already exists/);
 assert.throws(()=>command(s,"demo-new-manager",cmd),/authorized/);
});
test("manufacturer grounding never crosses selected make",()=>{
 let s=seedDemo();
 s.scripts.push({...s.scripts[0],id:"other-make",segment:"manufacturer",make:"Lincoln"});
 assert.ok(!approvedGrounding(s,"demo-marcus","manufacturer","Ford").some(p=>p.id==="other-make"));
 assert.ok(approvedGrounding(s,"demo-marcus","manufacturer","Lincoln").some(p=>p.id==="other-make"));
});

test("job-title permissions and optional department setup are validated",()=>{
 let s=seedDemo(),p=s.profile;
 s=command(s,"demo-gm",{type:"profile.update",profile:p,adminTitle:"GM",setupTeams:true,enableBDC:true}).state;
 const bdc=s.teams.find(t=>t.department==="bdc");assert.ok(bdc);
 assert.throws(()=>command(s,"demo-new-manager",{type:"member.invite",name:"GSM",email:"gsm@example.test",role:"admin",title:"GSM",teamIds:[]}),/primary/);
 assert.throws(()=>command(s,"demo-gm",{type:"member.invite",name:"BDC",email:"bdc@example.test",role:"rep",title:"BDC Staff",teamIds:["team-new"]}),/BDC/);
 const out=command(s,"demo-gm",{type:"member.invite",name:"BDC",email:"bdc@example.test",role:"rep",title:"BDC Staff",teamIds:[bdc.id]});
 const inv=out.state.invites.at(-1),accepted=acceptInvitation(out.state,{invitationId:inv.id,hash:inv.hash,userId:"bdc-rep",verifiedEmail:inv.email},now);
 assert.equal(accepted.member.title,"BDC Staff");assert.equal(accepted.member.role,"rep");
 assert.ok(!workspaceView(accepted.state,"demo-new-manager",now).members.some(m=>m.id==="bdc-rep"));
 const closer=command(accepted.state,"demo-gm",{type:"member.invite",name:"Closer",email:"closer@example.test",role:"rep",title:"Closer",teamIds:["team-new"]}).state.invites.at(-1);
 assert.equal(closer.title,"Closer");assert.equal(closer.role,"rep");
});
