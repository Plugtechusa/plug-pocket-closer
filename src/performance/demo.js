import {emptyWorkspace,applyCommand,workspaceView,acceptInvitation} from "./domain.js";
import {SKILLS,QUESTION_BANK} from "./learning.js";
const KEY="ppc_performance_demo_v2";
const demoMembers=[
  {id:"demo-gm",name:"Alex Morgan",title:"GM",role:"admin",teamIds:[],active:true},
  {id:"demo-new-manager",name:"Jordan Lee",title:"New Car Manager",role:"manager",teamIds:["team-new"],active:true},
  {id:"demo-used-manager",name:"Sam Rivera",title:"Used Car Manager",role:"manager",teamIds:["team-used"],active:true},
  {id:"demo-marcus",name:"Marcus Bell",role:"rep",teamIds:["team-new"],active:true},
  {id:"demo-jessica",name:"Jessica Grant",role:"rep",teamIds:["team-new"],active:true},
  {id:"demo-david",name:"David Harris",role:"rep",teamIds:["team-used"],active:true},
  {id:"demo-anthony",name:"Anthony Brooks",role:"rep",teamIds:["team-used"],active:true},
];
const today=()=>new Date().toISOString();
const datePlus=(n)=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
export function seedDemo(){
  const s=emptyWorkspace("demo-location","Summit Motors — Demo");
  s.profile={...s.profile,makes:["Ford","Lincoln"],frequency:"weekly",process:"Greet • Discover • Confirm needs • Demonstrate • Review options • Ask for a decision • Follow up",guidelines:"Verify vehicle details, availability and terms before promising anything. Practice with fictional buyers only."};
  s.teams=[{id:"team-new",name:"New Car Sales",segment:"new"},{id:"team-used",name:"Pre-Owned Sales",segment:"used"}];
  s.members=demoMembers.map(m=>({...m,teamIds:[...m.teamIds]}));
  const now=today();
  s.tasks=[
    {id:"task-1",title:"Handle three common objections",description:"Practice payment, spouse and think-it-over concerns using the curriculum.",type:"Roleplay",skill:"objections",assignees:["demo-marcus","demo-jessica","demo-david"],dueDate:datePlus(3),repeat:"weekly",moduleId:6,scriptId:null,createdBy:"demo-gm",createdAt:now,archived:false},
    {id:"task-2",title:"SPIN discovery check",description:"Complete the evidence-based discovery knowledge check.",type:"Knowledge check",skill:"discovery",assignees:["demo-david","demo-anthony"],dueDate:datePlus(1),repeat:"once",moduleId:null,scriptId:null,createdBy:"demo-used-manager",createdAt:now,archived:false},
    {id:"task-3",title:"Review our internet lead opener",description:"Read the approved opening and practice it aloud.",type:"Script review",skill:"prospecting",assignees:["demo-marcus","demo-jessica"],dueDate:datePlus(5),repeat:"once",moduleId:null,scriptId:"script-1",createdBy:"demo-new-manager",createdAt:now,archived:false},
    {id:"task-4",title:"Follow-up check-in",description:"Review your consent-based follow-up plan with your manager; no customer data here.",type:"Manager follow-up",skill:"followup",assignees:["demo-anthony"],dueDate:datePlus(-1),repeat:"once",moduleId:null,scriptId:null,createdBy:"demo-used-manager",createdAt:now,archived:false},
  ];
  s.completions=[{taskId:"task-3",userId:"demo-marcus",cycle:datePlus(5),completedAt:now,note:"Read and rehearsed the approved script."}];
  s.posts=[
    {id:"post-1",authorId:"demo-gm",channel:"announcements",teamId:null,recipientId:null,title:"This week's development focus",body:"Practice discovery before presenting any vehicle. Remember to tie the feature to the buyer's stated need and review your assignment by Friday.",at:now,pinned:true,requiresAck:true,acknowledgedBy:["demo-marcus"],replies:[{id:"reply-1",authorId:"demo-new-manager",body:"We'll practice the opener in our next meeting.",at:now}]},
    {id:"post-2",authorId:"demo-used-manager",channel:"objection",teamId:"team-used",recipientId:null,title:"Customer wants to shop around",body:"Acknowledge their request, ask what hasn't been resolved, and agree on a useful follow-up. Share one response in this thread.",at:now,pinned:false,requiresAck:false,acknowledgedBy:[],replies:[]},
    {id:"post-3",authorId:"demo-used-manager",channel:"coaching",teamId:null,recipientId:"demo-anthony",title:"Discovery focus",body:"Let's work on open-ended questions and verify needs before reviewing numbers. Complete the discovery assignment and we can discuss the results.",at:now,pinned:false,requiresAck:false,acknowledgedBy:[],replies:[]},
    {id:"post-4",authorId:"demo-new-manager",channel:"wins",teamId:"team-new",recipientId:null,title:"Practice pays off",body:"Great work getting comfortable with the referral ask. Keep up the daily drills.",at:now,pinned:false,requiresAck:false,acknowledgedBy:[],replies:[]},
  ];
  s.scripts=[
    {id:"script-1",title:"Internet lead opener",category:"Phone & internet leads",segment:"universal",teamId:null,make:"",body:"Thanks for reaching out! I can check the vehicle's current availability for you. What are you hoping your next vehicle helps you accomplish? Would a quick call or a visit work better?",source:"Summit Motors demo sales process",status:"approved",version:1,versions:[],createdBy:"demo-gm",updatedBy:"demo-gm",updatedAt:now,approvedBy:"demo-gm",approvedAt:now},
    {id:"script-2",title:"Pre-owned comparison",category:"Presentation",segment:"used",teamId:"team-used",make:"",body:"Let's compare the actual year, trim, mileage, condition, vehicle history and total out-the-door price. I'll verify the details and we can decide what meets your needs.",source:"Summit Motors demo playbook",status:"approved",version:1,versions:[],createdBy:"demo-used-manager",updatedBy:"demo-used-manager",updatedAt:now,approvedBy:"demo-used-manager",approvedAt:now},
    {id:"script-3",title:"New model fact-check checklist",category:"Product facts",segment:"manufacturer",make:"Ford",teamId:"team-new",body:"Confirm model year, trim, equipment, official vehicle documentation and availability before making a feature claim. Add a verified source reference before approval.",source:"",status:"draft",version:1,versions:[],createdBy:"demo-new-manager",updatedBy:"demo-new-manager",updatedAt:now,approvedBy:null,approvedAt:null},
  ];
  // These historical values are explicitly demo sample evidence, not actual learners.
  const scores=[[91,94,88,86,79,87,95,84],[75,90,80,83,85,71,88,90],[68,75,62,77,70,72,84,68],[65,68,48,61,53,67,71,58]];
  demoMembers.filter(m=>m.role==="rep").forEach((m,i)=>SKILLS.forEach((skill,j)=>{
    if(i===3&&j===7)return;
    s.assessments.push({id:"sample-"+i+"-"+j,userId:m.id,skill:skill.id,source:"roleplay",score:scores[i][j],at:now,summary:"Illustrative demo evaluation.",details:null,taskId:null});
    if(j%2===0)s.assessments.push({id:"sample-k-"+i+"-"+j,userId:m.id,skill:skill.id,source:"knowledge",score:scores[i][j]>=80?100:67,at:now,summary:"Illustrative demo knowledge check.",details:null,taskId:null});
  }));
  return s;
}
let fallback=null,customDemo=null,customActive=false;
export const isSignupDemo=()=>customActive;
export function restoreStandardDemo(){customActive=false;}
export function startDealerDemo(r){
 const s=emptyWorkspace("demo-signup-location",r.name);s.members.push({id:"demo-gm",name:r.adminName,role:"admin",title:r.adminTitle,active:true,teamIds:[]});
 customDemo=applyCommand(s,"demo-gm",{type:"profile.update",profile:{...s.profile,name:s.profile.name,kind:r.kind,segments:r.segments,makes:r.makes},adminTitle:r.adminTitle,setupTeams:true,enableBDC:r.roles.bdcStaff+r.roles.bdcManager>0},{now:today(),id:()=>crypto.randomUUID()}).state;customActive=true;return customDemo;
}
function read(){if(customActive&&customDemo)return customDemo;try{const data=localStorage.getItem(KEY);if(data){const s=JSON.parse(data);if(s.locationId==="demo-location")return s;}}catch{}return fallback||seedDemo();}
function write(s){if(customActive){customDemo=s;return;}fallback=s;try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
export function resetDemo(){if(customActive){customActive=false;return read();}const s=seedDemo();write(s);return s;}
export function demoView(actorId){const s=read();write(s);return workspaceView(s,actorId,today(),QUESTION_BANK);}
export function demoActors(){return read().members.filter(m=>m.active).map(({id,name,role,title})=>({id,name,role,title}));}
const generateId=()=>crypto.randomUUID();
export function demoCommand(actorId,cmd){
  let state=read();
  const ctx={now:today(),id:generateId,questionBank:QUESTION_BANK,inviteSecret:()=>{const code="DEMO-"+generateId();return {hash:code,code}}};
  const out=applyCommand(state,actorId,cmd,ctx);
  write(out.state);return {view:workspaceView(out.state,actorId,today(),QUESTION_BANK),result:out.result};
}
// Demo practice reports are separate from live AI evidence; no API call and no
// client-supplied fabricated score gets stored through this adapter.
export const DEMO_NOTICE="Fictional dealership, local-only changes and sample history. No real AI or shared records.";

export function demoAccept(actorId,invitationId){const state=read();const actor=state.members.find(m=>m.id===actorId&&m.active);if(actor?.role!=="admin"&&actor?.role!=="manager")throw Error("Manager permission required.");const i=state.invites.find(i=>i.id===invitationId&&i.status==="pending");if(!i||(actor.role==="manager"&&(i.role!=="rep"||i.teamIds.some(t=>!actor.teamIds.includes(t)))))throw Error("Invitation unavailable.");const userId=generateId();const out=acceptInvitation(state,{invitationId,hash:i.hash,userId,verifiedEmail:i.email},today());write(out.state);return {view:workspaceView(out.state,actorId,today()),result:{memberId:userId}};}
