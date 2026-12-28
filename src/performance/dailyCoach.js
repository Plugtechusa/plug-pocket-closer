// Personal coaching is private by default. Durable memory stores only selected
// development categories; no customer records, names or conversation transcript.
import {SKILLS} from "./learning.js";
import {ACTIVITY_FIELDS,DEFAULT_TARGETS,emptyCounts,dateOffset,coachingFocus,prospectingSummary,dailyProgress,applyProspecting} from "./prospecting.js";
export const BLOCKERS=[
 ["none","No significant barrier"],["time","Time management / workload"],["confidence","Confidence or opening conversations"],
 ["list","Eligible outreach list / contact quality"],["appointment","Asking for the appointment"],["show","Appointments did not show"],
 ["discovery","Understanding customer needs"],["product","Product knowledge / demonstration"],["objection","Unresolved customer concerns"],
 ["closing","Asking for the next step"],["followup","Follow-up consistency"],["digital","Digital content consistency"],["other","Other / still working it out"]
];
export const COMMITMENTS=[
 ["none","No specific commitment"],["outreach","Protect a prospecting block"],["followup","Complete targeted follow-ups"],["referrals","Ask for permission-based referrals"],
 ["content","Create helpful digital content"],["appointment","Practice a clear appointment ask"],["roleplay","Practice one customer scenario"],["knowledge","Review product / curriculum knowledge"],["manager","Ask my manager for coaching"]
];
export const skillIds=SKILLS.map(s=>s.id);
const blockerSkill={time:"prospecting",confidence:"rapport",list:"prospecting",appointment:"prospecting",show:"followup",discovery:"discovery",product:"presentation",objection:"objections",closing:"closing",followup:"followup",digital:"presentation"};
export const labelFor=(list,id)=>list.find(x=>x[0]===id)?.[1]||"Not selected";
export const skillName=id=>SKILLS.find(s=>s.id===id)?.name||"General development";
const strict=(value,keys)=>value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&Object.keys(value).every(k=>keys.includes(k));
const validDay=day=>typeof day==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+"T00:00:00Z"))&&new Date(day+"T00:00:00Z").toISOString().slice(0,10)===day;
export const validCoachDay=(day,now,back=0)=>validDay(day)&&day>=dateOffset(now.slice(0,10),-1-back)&&day<=dateOffset(now.slice(0,10),1);
export const validUpdates=updates=>Array.isArray(updates)&&updates.length>0&&updates.length<=ACTIVITY_FIELDS.length&&new Set(updates.map(x=>x?.key)).size===updates.length&&updates.every(x=>strict(x,["key","count"])&&ACTIVITY_FIELDS.some(([key])=>key===x.key)&&Number.isInteger(x.count)&&x.count>=0&&x.count<=1000);
const inList=(list,id)=>list.some(([key])=>key===id);
const check=(ok,message,fail,status=400)=>{if(!ok)fail(message,status);};
const retentionDay=now=>dateOffset(now.slice(0,10),-90);
const ownDays=(state,uid,now)=>(state.dailyCoachDays||[]).filter(d=>d.userId===uid&&d.day>=retentionDay(now)).sort((a,b)=>b.day.localeCompare(a.day));
const ownMemory=(state,uid,now)=>(state.dailyCoachMemory||[]).find(r=>r.userId===uid&&r.updatedAt.slice(0,10)>=retentionDay(now))||null;
export function createDailyPlan(state,userId,day,now,profile){
 const last=ownDays(state,userId,now).find(d=>d.day<day&&d.reflection);
 const memory=ownMemory(state,userId,now);
 const reports=(state.prospectingReports||[]).filter(r=>r.userId===userId);
 const prior=reports.filter(r=>r.day<day&&r.day>=dateOffset(day,-7)).sort((a,b)=>b.day.localeCompare(a.day))[0];
 const targets=state.prospectingTargets?.find(t=>t.userId===userId)?.targets||DEFAULT_TARGETS;
 const weak=profile?.skills?.filter(s=>s.score!==null).sort((a,b)=>a.score-b.score)[0];
 const recent=profile?.skills?.filter(s=>s.lastAt&&s.lastAt.slice(0,10)>=dateOffset(day,-7))||[];
 const priority=profile?.priorities?.find(s=>!recent.some(r=>r.id===s.id))||profile?.priorities?.[0];
 let skill,reason;
 if(memory?.focus&&skillIds.includes(memory.focus)){skill=memory.focus;reason="Your saved development priority.";}
 else if(last?.reflection&&blockerSkill[last.reflection.blocker]){skill=blockerSkill[last.reflection.blocker];reason="Based on the barrier you identified in your last review.";}
 else if(weak&&weak.score<75){skill=weak.id;reason="Recent assessed skill suggests this is a useful practice opportunity.";}
 else if(prior&&dailyProgress(prior.counts,targets).percent!==null&&dailyProgress(prior.counts,targets).percent<85){skill=coachingFocus(prior,targets).skill;reason="Based on your recent self-reported activities and targets.";}
 else {skill=priority?.id||"prospecting";reason=priority?.score==null?"Build evidence in an unmeasured skill.":"Continue developing your recent practice priorities.";}
 const training=skill==="objections"?"objections":profile?.skills?.find(s=>s.id===skill)?.knowledge===null||!profile?.skills?.find(s=>s.id===skill)?"knowledge":"roleplay";
 return {skill,training,reason,minutes:training==="roleplay"?8:5,drill:SKILLS.find(s=>s.id===skill)?.drill||"Practice a specific next step.",targets:{...targets},followThrough:last?.reflection?.commitment||memory?.commitment||"none"};
}
export function dailyTrainingEvidence(state,row){
 if(!row?.startedAt)return false;
 const from=row.startedAt,until=new Date(Date.parse(row.startedAt)+86400000).toISOString();
 const baseline=new Set(row.baselineEvidence||[]);
 if(row.plan.training==="objections"){
  const history=state.objectionProgress?.find(p=>p.userId===row.userId)?.history||[];
  return history.some(h=>!baseline.has(h.id)&&h.at>=from&&h.at<until);
 }
 return state.assessments.some(a=>!baseline.has(a.id)&&a.userId===row.userId&&a.skill===row.plan.skill&&(a.source==="knowledge"||(row.plan.training==="roleplay"&&a.source==="roleplay"))&&a.at>=from&&a.at<until);
}
export function dailyCoachView(state,actor,allowed,now){
 const rows=(state.dailyCoachDays||[]).filter(d=>d.day>=retentionDay(now));
 if(actor.role==="rep"){
  return {days:ownDays(state,actor.id,now).map(d=>{const {baselineEvidence,...visible}=d;return {...visible,trainingComplete:dailyTrainingEvidence(state,d)};}),memory:ownMemory(state,actor.id,now),shared:[]};
 }
 // Managers only see explicitly shared commitments for the people they may manage.
 return {days:[],memory:null,shared:rows.filter(d=>allowed.has(d.userId)&&d.reflection?.share===true).map(d=>({userId:d.userId,day:d.day,commitment:d.reflection.commitment,skill:d.plan?.skill||null,trainingComplete:dailyTrainingEvidence(state,d),reviewedAt:d.reflection.updatedAt}))};
}
export function applyDailyCoach(state,actor,cmd,now,{fail,profile,canManage,isManager}){
 check(actor.role==="rep","Personal coaching is for your own salesperson account.",fail,403);
 const uid=actor.id,rows=state.dailyCoachDays||[],memory=state.dailyCoachMemory||[];
 const write=row=>{state.dailyCoachDays=[...rows.filter(d=>d.day>=retentionDay(now)&&!(d.userId===uid&&d.day===row.day)),row];};
 switch(cmd.type){
 case "daily.start":{
  check(strict(cmd,["type","day"])&&validCoachDay(cmd.day,now),"Choose today's date.",fail);
  const previous=rows.find(d=>d.userId===uid&&d.day===cmd.day);
  if(previous?.startedAt)return;
  const plan=createDailyPlan(state,uid,cmd.day,now,profile);
  const baselineEvidence=plan.training==="objections"?(state.objectionProgress?.find(p=>p.userId===uid)?.history||[]).filter(h=>h.at>=now).map(h=>h.id):state.assessments.filter(a=>a.userId===uid&&a.skill===plan.skill&&a.at>=now).map(a=>a.id);
  write({userId:uid,day:cmd.day,startedAt:now,plan,baselineEvidence,reflection:previous?.reflection||null});
  break;}
 case "daily.reflect":{
  check(strict(cmd,["type","day","blocker","commitment","share"])&&validCoachDay(cmd.day,now,7)&&inList(BLOCKERS,cmd.blocker)&&inList(COMMITMENTS,cmd.commitment)&&typeof cmd.share==="boolean","Choose a valid obstacle and commitment.",fail);
  check((state.prospectingReports||[]).some(r=>r.userId===uid&&r.day===cmd.day),"Save the activity check-in before reviewing the day.",fail);
  const previous=rows.find(d=>d.userId===uid&&d.day===cmd.day);
  write({userId:uid,day:cmd.day,startedAt:previous?.startedAt||null,plan:previous?.plan||createDailyPlan(state,uid,cmd.day,now,profile),baselineEvidence:previous?.baselineEvidence||[],reflection:{blocker:cmd.blocker,commitment:cmd.commitment,share:cmd.share,updatedAt:now}});
  break;}
 case "daily.remember":{
  check(strict(cmd,["type","focus","blocker","commitment"])&&skillIds.includes(cmd.focus)&&inList(BLOCKERS,cmd.blocker)&&inList(COMMITMENTS,cmd.commitment),"Choose a valid development priority.",fail);
  state.dailyCoachMemory=[...memory.filter(m=>m.userId!==uid&&m.updatedAt.slice(0,10)>=retentionDay(now)),{userId:uid,focus:cmd.focus,blocker:cmd.blocker,commitment:cmd.commitment,updatedAt:now}];break;}
 case "daily.clearMemory":
  check(strict(cmd,["type"]),"Invalid request.",fail);
  state.dailyCoachMemory=memory.filter(m=>m.userId!==uid);
  state.dailyCoachDays=rows.filter(d=>d.userId!==uid);
  break;
 case "daily.confirmActivity":{
  check(strict(cmd,["type","day","updates"])&&validCoachDay(cmd.day,now,7)&&validUpdates(cmd.updates),"Review the suggested whole-number activity totals.",fail);
  const old=(state.prospectingReports||[]).find(r=>r.userId===uid&&r.day===cmd.day);
  const counts={...(old?.counts||emptyCounts()),...Object.fromEntries(cmd.updates.map(x=>[x.key,x.count]))};
  // Merge only confirmed fields into the latest server report within the existing
  // workspace lock/transaction; nothing from a model is saved automatically.
  applyProspecting(state,actor,{type:"prospecting.report",day:cmd.day,counts},now,{fail,canManage,isManager});break;}
 default:fail("Unknown coaching command.");
 }
}
export function coachingContext(state,userId,day,now,profile){
 const rows=(state.prospectingReports||[]).filter(r=>r.userId===userId&&r.day<=day&&r.day>=dateOffset(day,-6));
 const report=rows.find(r=>r.day===day),month=prospectingSummary(state.prospectingReports||[],userId,day.slice(0,7)+"-01",day);
 const goal=state.prospectingGoals?.find(g=>g.userId===userId&&g.month===day.slice(0,7));
 const days=ownDays(state,userId,now);
 const memory=ownMemory(state,userId,now);
 // Deliberately strip identifiers, names, income, transcripts, manager notes,
 // playbooks and unrelated members. Model gets only bounded activity and skill data.
 return {date:day,today:report?.counts||null,lastSevenDays:{reportedDays:rows.length,totals:prospectingSummary(rows,userId,dateOffset(day,-6),day).totals},month:{reportedDays:month.days,vehiclesSold:month.totals.sold,salesGoal:goal?.sales??null},targets:state.prospectingTargets?.find(t=>t.userId===userId)?.targets||DEFAULT_TARGETS,skills:profile?.skills?.map(s=>({id:s.id,score:s.score,count:s.count}))||[],developmentMemory:memory?{focus:memory.focus,blocker:memory.blocker,commitment:memory.commitment}:null,recentReviews:days.filter(d=>d.day<=day&&d.reflection).slice(0,5).map(d=>({day:d.day,blocker:d.reflection.blocker,commitment:d.reflection.commitment})),activePlan:days.find(d=>d.day===day)?.plan||null};
}
// Conservative offline parser. Only clear absolute totals, never ambiguous
// "calls", additive language, negative quantities or inferred counts.
const offlinePatterns=[
 ["prospects","in-person prospects?|walk-ins?"],["inboundCalls","inbound calls?"],["outboundCalls","outbound calls?"],
 ["conversations","live phone conversations?|phone conversations?"],["followups","follow-ups?|follow ups?|follow-up contacts?"],
 ["referrals","referral requests?"],["posts","social posts?|social media posts?"],["videos","walkaround videos?|walk-around videos?"],
 ["digitalInquiries","digital inquir(?:y|ies)"],["appointmentsSet","appointments? set"],["appointmentsShown","appointments? shown"],
 ["testDrives","test drives?"],["writeups","write-ups?|write ups?"],["sold","vehicles? sold|cars? sold|sales?"]
];
export function parseOfflineTotals(text){
 if(/\b(?:more|another|additional|extra|earlier|yesterday|last week|subtract|instead of|not|didn't|did not|about|around|approximately|or|between|tomorrow|plan|goal|want|need|will|target|cancelled|canceled|no longer|aim|hope|should|could|going to|expected|forecast|if)\b|[-−]\s*\d|\d+\s*[-–]\s*\d/i.test(text))return [];
 return offlinePatterns.flatMap(([key,pattern])=>{
  const direct=[...text.matchAll(new RegExp("(?:^|[^\\w.,])([0-9]{1,4})\\s+(?:"+pattern+")\\b","gi"))];
  const verbs={sold:"sold",appointmentsSet:"set|booked",appointmentsShown:"had|showed"};
  const nouns={sold:"cars?|vehicles?",appointmentsSet:"appointments?",appointmentsShown:"appointments? show"};
  const alternate=verbs[key]?[...text.matchAll(new RegExp("\\b(?:"+verbs[key]+")\\s+([0-9]{1,4})\\s+(?:"+nouns[key]+")\\b","gi"))]:[];
  const matches=[...direct,...alternate];
  if(matches.length!==1)return [];
  const count=Number(matches[0][1]);return count<=1000?[{key,count}]:[];
 });
}
