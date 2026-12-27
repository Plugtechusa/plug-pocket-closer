// Numeric, self-reported activity only. This is not a CRM, customer record,
// verified sales leaderboard or employment score.
export const ACTIVITY_FIELDS=[
 ["prospects","In-person prospects",null],["inboundCalls","Inbound calls",null],
 ["outboundCalls","Outbound calls",20],["conversations","Live phone conversations",null],
 ["followups","Follow-up contacts",15],["referrals","Referral requests",3],
 ["posts","Social posts",1],["videos","Walkaround videos",1],
 ["digitalInquiries","Digital inquiries",null],["appointmentsSet","Appointments set",2],
 ["appointmentsShown","Appointments shown",null],["testDrives","Test drives",null],
 ["writeups","Write-ups",null],["sold","Vehicles sold",null]
];
export const DEFAULT_TARGETS=Object.fromEntries(ACTIVITY_FIELDS.filter(x=>x[2]!==null).map(([k,,n])=>[k,n]));
export const emptyCounts=()=>Object.fromEntries(ACTIVITY_FIELDS.map(([k])=>[k,0]));
export const PROSPECTING_LESSONS=[
 {id:"routine",title:"Build your prospecting routine",learn:"Create a protected daily outreach block. Prioritize warm conversations and legitimate permission-based contacts before opening new channels.",do:"Schedule two short outreach blocks; choose a specific outcome and record the totals.",skills:"Module 2: Prospecting",moduleId:2},
 {id:"personal",title:"Personal brand & social media",learn:"Become known for helpful, consistent information. Share who you help, practical buying tips and dealership-approved content on platforms your audience actually uses.",do:"Publish one helpful post with a clear invitation to ask a question. Track inquiries separately from views.",skills:"Module 2: Prospecting",moduleId:2},
 {id:"video",title:"Vehicle walkaround video",learn:"Start with the buyer's use case, show two or three verified features, demonstrate the value, and invite a question or appointment. Confirm vehicle availability and permission to film.",do:"Record a 30–60 second walkaround using only verified facts; ask a colleague for feedback.",skills:"Module 5: Product presentation",moduleId:5},
 {id:"followup",title:"Unsold traffic and previous buyers",learn:"Follow up on the actual conversation. Ask about their priorities, confirm their preferred contact method, and earn permission for a meaningful next step.",do:"Contact eligible prospects with a specific helpful reason, not simply 'checking in.'",skills:"Module 9: Follow-up",moduleId:9},
 {id:"referral",title:"Build a referral network",learn:"Earn referrals through service after the sale. Ask for introductions, not someone else's private contact data without consent.",do:"Ask three satisfied customers or referral partners for a permission-based introduction.",skills:"Module 9: Follow-up",moduleId:9},
 {id:"database",title:"Database mining, equity and lease maturity",learn:"Use dealership-authorized CRM/DMS views externally to identify eligible previous buyers, lease maturity and appraisal opportunities. Never promise equity, incentives or approval before verification.",do:"Choose an authorized list and prepare a useful appraisal or ownership conversation; report aggregate activity only.",skills:"Module 18: Advanced prospecting",moduleId:18},
 {id:"appointment",title:"Turn conversations into appointments",learn:"Confirm the customer's reason for visiting, discuss a specific time, explain what you will prepare, and respect their communication preferences.",do:"Practice asking for a specific appointment; confirm details and record aggregate set and shown counts.",skills:"Module 2: Prospecting",moduleId:2}
];
const plain=v=>v&&typeof v==="object"&&!Array.isArray(v);
const validDay=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+"T00:00:00Z"))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
export const dateOffset=(date,n)=>new Date(Date.parse(date+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
export const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
const dateWithin=(date,now,days)=>validDay(date)&&date>=dateOffset(now.slice(0,10),-days)&&date<=dateOffset(now.slice(0,10),1);
const strictKeys=(obj,keys)=>plain(obj)&&Object.keys(obj).length===keys.length&&Object.keys(obj).every(k=>keys.includes(k));
const check=(ok,message,fail,status=400)=>{if(!ok)fail(message,status);};
export function applyProspecting(s,a,cmd,now,{fail,canManage,isManager}){
 const manager=isManager(a),rep=a.role==="rep";
 const rows=s.prospectingReports||[],targets=s.prospectingTargets||[],goals=s.prospectingGoals||[];
 const target=cmd.type==="prospecting.targets"?s.members.find(m=>m.id===cmd.userId):a;
 check(target&&target.active&&target.role==="rep"&&(target.id===a.id||(manager&&canManage(a,target))),"Salesperson access required.",fail,403);
 if(cmd.type==="prospecting.report"){
  check(rep&&strictKeys(cmd,["type","day","counts"])&&dateWithin(cmd.day,now,180),"Choose a report date within the last 180 days.",fail);
  check(strictKeys(cmd.counts,ACTIVITY_FIELDS.map(x=>x[0]))&&Object.values(cmd.counts).every(v=>integer(v,1000)),"Enter whole activity counts from 0 to 1,000.",fail);
  const prior=rows.find(r=>r.userId===a.id&&r.day===cmd.day);
  const row={userId:a.id,day:cmd.day,counts:cmd.counts,source:"self-reported",createdAt:prior?.createdAt||now,updatedAt:now};
  // Replace a report rather than incrementing: correction and replay are safe.
  s.prospectingReports=[...rows.filter(r=>r.day>=dateOffset(now.slice(0,10),-180)&&!(r.userId===a.id&&r.day===cmd.day)),row];
 }else if(cmd.type==="prospecting.targets"){
  check(strictKeys(cmd,["type","userId","targets"])&&strictKeys(cmd.targets,Object.keys(DEFAULT_TARGETS))&&Object.values(cmd.targets).every(v=>integer(v,1000)),"Enter valid daily targets.",fail);
  const previous=targets.find(t=>t.userId===target.id);
  if(!manager&&previous?.assignedBy&&previous.assignedBy!==a.id)fail("Your manager assigned these targets. Ask them to update the plan.",403);
  s.prospectingTargets=[...targets.filter(t=>t.userId!==target.id),{userId:target.id,targets:cmd.targets,assignedBy:a.id,updatedAt:now}];
 }else if(cmd.type==="prospecting.goals"){
  check(rep&&strictKeys(cmd,["type","month","sales","income"])&&validDay(cmd.month+"-01")&&[-1,0,1].some(offset=>cmd.month===dateOffset(now.slice(0,10),offset).slice(0,7))&&integer(cmd.sales,1000)&&integer(cmd.income,1000000),"Choose a valid monthly sales and income goal.",fail);
  s.prospectingGoals=[...goals.filter(g=>g.month>=dateOffset(now.slice(0,10),-180).slice(0,7)&&!(g.userId===a.id&&g.month===cmd.month)),{userId:a.id,month:cmd.month,sales:cmd.sales,income:cmd.income,updatedAt:now}];
 }else fail("Unknown prospecting command.");
}
export function prospectingView(state,allowed,now,actorId){
 const reports=(state.prospectingReports||[]).filter(r=>allowed.has(r.userId)&&r.day>=dateOffset(now.slice(0,10),-180));
 // Income goals stay private even when the manager can see reported activity.
 return {reports,targets:(state.prospectingTargets||[]).filter(r=>allowed.has(r.userId)),goals:(state.prospectingGoals||[]).filter(g=>g.userId===actorId)};
}
export function prospectingSummary(rows,userId,from,to){
 const own=rows.filter(r=>r.userId===userId&&r.day>=from&&r.day<=to);
 const totals=emptyCounts();for(const r of own)for(const key of Object.keys(totals))totals[key]+=r.counts[key]||0;
 return {totals,days:own.length};
}
export function dailyProgress(counts,targets){
 const active=Object.keys(targets).filter(k=>targets[k]>0);
 return {completed:active.filter(k=>(counts[k]||0)>=targets[k]).length,total:active.length,percent:active.length?Math.round(active.reduce((sum,k)=>sum+Math.min((counts[k]||0)/targets[k],1),0)*100/active.length):null};
}
export function coachingFocus(report,targets){
 if(!report)return {title:"Start your check-in",question:"What opportunities did you create today? Log your actual totals, including zero if none.",skill:"prospecting",action:"Log today's activity first."};
 const c=report.counts;
 if(c.outboundCalls<(targets.outboundCalls||0))return {title:"Create more conversations",question:"What kept you from reaching your outbound goal: time, list quality, or uncertainty about what to say?",skill:"prospecting",action:"Practice an opening and protect your next outreach block."};
 if(c.posts<(targets.posts||0)||c.videos<(targets.videos||0))return {title:"Build digital visibility",question:"What is stopping you from posting useful content consistently?",skill:"presentation",action:"Create a walkaround or educational post using verified facts."};
 if(c.conversations>=5&&c.appointmentsSet===0)return {title:"Practice the appointment ask",question:"Were customers not ready, or did the conversation end without a clear next step?",skill:"prospecting",action:"Roleplay a permission-based appointment conversation."};
 if(c.followups<(targets.followups||0))return {title:"Follow through",question:"Which type of opportunity is most likely to benefit from a helpful follow-up?",skill:"followup",action:"Practice a specific callback and agree on the next step."};
 if(c.appointmentsShown>0&&c.sold===0)return {title:"Review showroom opportunities",question:"What concerns kept the visits from progressing? Explore the underlying reason, not just the numbers.",skill:"objections",action:"Practice discovery and objection handling."};
 return {title:"Build on today's effort",question:"Which activity produced the most useful conversations, and what could you improve tomorrow?",skill:"prospecting",action:"Practice one outreach scenario and repeat what worked."};
}
