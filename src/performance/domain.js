import {dailyCoachView,applyDailyCoach} from "./dailyCoach.js";
import {applyProspecting,prospectingView} from "./prospecting.js";
import {OBJECTION_SKILLS,OBJECTION_TRACKS,adaptiveProfile,advanceAdaptive,nextAdaptiveCase,visibleAdaptiveChallenge,answerAdaptiveChallenge,availableFocus} from "../data/adaptiveObjections.js";
import {SKILLS,SCRIPT_CATEGORIES,CHANNELS,QUESTION_BANK,MODULE_SKILL} from "./learning.js";
export class PerformanceError extends Error {
  constructor(message,status=400){super(message);this.status=status;}
}
const fail=(message,status)=>{throw new PerformanceError(message,status);};
const clone=v=>JSON.parse(JSON.stringify(v));
const has=(a,v)=>Array.isArray(a)&&a.includes(v);
const clean=(v,n,required=true)=>{
  if(typeof v!=="string"||v.length>n||(required&&!v.trim()))fail("Please enter valid text ("+n+" character limit).");
  return v.trim();
};
const optional=(v,n)=>clean(v??"",n,false);
const oneOf=(v,options)=>{if(!options.includes(v))fail("Choose a valid option.");return v;};
const validId=v=>{if(typeof v!=="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(v))fail("Invalid identifier.");return v;};
const isoDate=v=>{if(typeof v!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(v)||Number.isNaN(Date.parse(v+"T00:00:00Z"))||new Date(v+"T00:00:00Z").toISOString().slice(0,10)!==v)fail("Choose a valid date.");return v;};
const dateNow=now=>new Date(now).toISOString().slice(0,10);
const daysBetween=(a,b)=>Math.floor((Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/86400000);
const addDays=(date,n)=>new Date(Date.parse(date+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
const uniq=a=>[...new Set(a)];
const strArray=(v,max,length)=>{if(!Array.isArray(v)||v.length>max)fail("Invalid list.");return uniq(v.map(s=>clean(s,length)));};
export const PERIODS={daily:1,weekly:7,monthly:30,quarterly:90,once:null};
export const TASK_TYPES=["Roleplay","Knowledge check","Script review","Training exercise","Manager follow-up","Objection drill"];
export const isManager=m=>m?.role==="manager"||m?.role==="admin";
export const isAdmin=m=>m?.role==="admin";
export const JOB_TITLES={admin:["GM","GSM"],manager:["New Car Manager","Used Car Manager","Sales Manager","BDC Manager"],rep:["Sales Staff","Closer","BDC Staff"]};
export const titleFor=m=>JOB_TITLES[m?.role]?.includes(m.title)?m.title:({admin:"GM",manager:"Sales Manager",rep:"Sales Staff"}[m?.role]||"Team member");
const primaryAdmin=s=>s.members.find(m=>m.role==="admin"&&m.active)?.id;
const checkedTitle=(role,title)=>oneOf(title||titleFor({role}),JOB_TITLES[role]||[]);
const checkTitleTeams=(s,title,ids)=>{
 const teams=ids.map(id=>getTeam(s,id));
 if(title==="New Car Manager"&&teams.some(t=>t.segment==="used"||t.department==="bdc"))fail("New Car Manager requires a new-car sales team.");
 if(title==="Used Car Manager"&&teams.some(t=>t.segment==="new"||t.department==="bdc"))fail("Used Car Manager requires a used-car sales team.");
 if(title.startsWith("BDC")&&teams.some(t=>t.department!=="bdc"))fail("BDC roles require a BDC team.");
 if(!title.startsWith("BDC")&&teams.some(t=>t.department==="bdc"))fail("Choose a BDC title for BDC team members.");
};
const allMember=state=>state.members.filter(m=>m.active);
export function actorFor(state,id){const m=state.members.find(m=>m.id===id&&m.active);if(!m)fail("Workspace membership not available.",403);return m;}
export function canManage(actor,member){
  return Boolean(actor&&member&&actor.active&&member.active&&isManager(actor)&&(isAdmin(actor)||(member.role==="rep"&&member.teamIds.some(id=>actor.teamIds.includes(id)))));
}
export function canSeeMember(actor,member){
  return actor.id===member.id||canManage(actor,member)||Boolean(member.active&&actor.teamIds.some(id=>member.teamIds.includes(id)));
}
const allowedReps=(s,a)=>allMember(s).filter(m=>m.role==="rep"&&canManage(a,m));
function ensureManager(a){if(!isManager(a))fail("Manager permission required.",403);}
function ensureAdmin(a){if(!isAdmin(a))fail("General manager permission required.",403);}
const canTeam=(a,id)=>isAdmin(a)||has(a.teamIds,id);
function getTeam(s,id){const t=s.teams.find(t=>t.id===id);if(!t)fail("Team not found.",404);return t;}
const activity=(s,a,type,subject,now)=>{s.activity.unshift({actorId:a.id,type,subject:optional(subject,200),at:now});s.activity=s.activity.slice(0,200);};
export function emptyWorkspace(locationId,name){
  return {version:1,locationId,profile:{name,kind:"Franchise",segments:["new","used"],makes:[],frequency:"weekly",process:"",guidelines:""},
    teams:[],members:[],tasks:[],completions:[],posts:[],scripts:[],assessments:[],challenges:[],invites:[],activity:[]};
}
// Daily/weekly/30-day/90-day cycles are aligned to first due date (UTC).
// Previous occurrences are not erased; each completion is tied to a specific date.
export function occurrence(task,today){
  const period=PERIODS[task.repeat];
  if(!period)return task.dueDate;
  const delta=daysBetween(task.dueDate,today);
  return addDays(task.dueDate,Math.max(0,Math.floor(delta/period))*period);
}
export function taskStatus(state,task,userId,today){
  const due=occurrence(task,today);const complete=state.completions.find(c=>c.taskId===task.id&&c.userId===userId&&c.cycle===due);
  return {due,complete:!!complete,completion:complete||null,overdue:!complete&&due<today};
}
export function skillProfile(assessments,userId,now){
  const from=new Date(new Date(now).getTime()-90*86400000).toISOString();
  const rows=SKILLS.map(skill=>{
    const evidence=assessments.filter(a=>a.userId===userId&&a.skill===skill.id&&a.at>=from&&a.at<=now)
      .sort((a,b)=>b.at.localeCompare(a.at)).slice(0,5);
    // Knowledge and roleplay are measured independently. The composite balances
    // the two sources if both exist; a lone source is labeled provisional.
    const average=items=>items.length?Math.round(items.reduce((n,r)=>n+r.score,0)/items.length):null;
    const roleplay=average(evidence.filter(r=>r.source==="roleplay"));
    const knowledge=average(evidence.filter(r=>r.source==="knowledge"));
    const score=roleplay===null?knowledge:knowledge===null?roleplay:Math.round(roleplay*.7+knowledge*.3);
    return {...skill,score,roleplay,knowledge,count:evidence.length,lastAt:evidence[0]?.at||null,provisional:roleplay===null||knowledge===null};
  });
  const measured=rows.filter(r=>r.score!==null);
  const composite=measured.length?Math.round(measured.reduce((n,r)=>n+r.score,0)/measured.length):null;
  const priorities=[...rows].sort((a,b)=>(a.score===null?-1:a.score)-(b.score===null?-1:b.score)).slice(0,3);
  return {skills:rows,composite,coverage:measured.length,total:rows.length,provisional:measured.length<8||measured.some(r=>r.provisional),priorities};
}
function visiblePost(s,a,p){
  if(!p||p.archived)return false;
  if(p.channel==="coaching"){
    const person=s.members.find(m=>m.id===p.recipientId);
    return a.id===p.authorId||a.id===p.recipientId||Boolean(person&&canManage(a,person));
  }
  return p.teamId===null||canTeam(a,p.teamId);
}
function visibleScript(a,p){return p.teamId===null||canTeam(a,p.teamId);}
function scriptAllowed(a,s){return isManager(a)&&visibleScript(a,s)&&(isAdmin(a)||(s.teamId!==null&&a.teamIds.includes(s.teamId)));}
const safeProfile=member=>({id:member.id,name:member.name,role:member.role,title:titleFor(member),teamIds:member.teamIds,active:member.active});
const publicChallenge=(c,bank)=>({id:c.id,skill:c.skill,taskId:c.taskId,expiresAt:c.expiresAt,questions:c.questionIds.map(id=>{const q=bank.find(q=>q.id===id);return {id:q.id,prompt:q.prompt,options:q.options};})});
export function workspaceView(state,actorId,now,questionBank=QUESTION_BANK){
  const actor=actorFor(state,actorId),allowed=new Set([actor.id,...allowedReps(state,actor).map(m=>m.id)]);
  const assessments=state.assessments.filter(a=>allowed.has(a.userId));
  const people=state.members.filter(m=>canSeeMember(actor,m)||(isAdmin(actor)&&m.active)).map(safeProfile);
  const tasks=state.tasks.filter(t=>t.assignees.some(id=>allowed.has(id))).map(t=>({...t,assignees:t.assignees.filter(id=>allowed.has(id))}));
  const posts=state.posts.filter(p=>visiblePost(state,actor,p)).map(p=>({...p,acknowledgedBy:p.acknowledgedBy.filter(id=>allowed.has(id)||id===actor.id)}));
  const scripts=state.scripts.filter(p=>visibleScript(actor,p)&&(p.status==="approved"||isManager(actor))).map(p=>({...p,versions:isManager(actor)?p.versions:[],body:p.body}));
  return {version:state.version,locationId:state.locationId,profile:state.profile,actor:safeProfile(actor),
    teams:state.teams.filter(t=>canTeam(actor,t.id)),members:people,tasks,completions:state.completions.filter(c=>allowed.has(c.userId)),
    posts,scripts,assessments,prospecting:prospectingView(state,allowed,now,actor.id),dailyCoach:dailyCoachView(state,actor,allowed,now),objectionProfiles:[...allowed].map(userId=>({userId,...adaptiveProfile(state.objectionProgress?.find(p=>p.userId===userId))})),profiles:people.filter(m=>allowed.has(m.id)&&m.role==="rep").map(m=>({userId:m.id,...skillProfile(assessments,m.id,now)})),
    invites:isAdmin(actor)?state.invites.map(i=>({id:i.id,name:i.name,email:i.email,role:i.role,title:titleFor(i),teamIds:i.teamIds,expiresAt:i.expiresAt,status:i.status})):
      isManager(actor)?state.invites.filter(i=>i.role==="rep"&&i.teamIds.every(id=>canTeam(actor,id))).map(i=>({id:i.id,name:i.name,email:i.email,role:i.role,title:titleFor(i),teamIds:i.teamIds,expiresAt:i.expiresAt,status:i.status})):[],
    challenges:state.challenges.filter(c=>c.userId===actor.id&&!c.usedAt&&c.expiresAt>now).map(c=>publicChallenge(c,questionBank)),
    primaryAdmin:isAdmin(actor)&&primaryAdmin(state)===actor.id,activity:isAdmin(actor)?state.activity.slice(0,50):[]};
}
function noteEvidence(s,a,entry,now){
  if(!entry||!has(SKILLS.map(s=>s.id),entry.skill)||!Number.isInteger(entry.score)||entry.score<0||entry.score>100||!["knowledge","roleplay"].includes(entry.source))fail("Invalid evidence.");
  if(s.assessments.some(x=>x.id===entry.id))return;
  s.assessments.push({id:entry.id,userId:a.id,skill:entry.skill,source:entry.source,score:entry.score,at:now,summary:optional(entry.summary,1200),details:entry.details||null,taskId:entry.taskId||null});
  // Keep compact scores/report evidence for 12 months; no transcript in workspace.
  const cutoff=new Date(new Date(now).getTime()-365*86400000).toISOString();
  s.assessments=s.assessments.filter(x=>x.at>=cutoff).slice(-15000);
}
export function recordRoleplay(state,userId,entry,now){
  // Server-only entrypoint. No public command permits client-supplied roleplay scores.
  const s=clone(state),a=actorFor(s,userId);
  if(a.role!=="rep")fail("Only a salesperson can record practice.",403);
  const skill=MODULE_SKILL[entry.moduleId];if(!skill)fail("Unknown roleplay scenario.");
  const taskId=entry.taskId||null;
  if(taskId){const t=s.tasks.find(x=>x.id===taskId);if(!t||!t.assignees.includes(a.id)||t.type!=="Roleplay"||t.moduleId!==entry.moduleId||t.archived)fail("Roleplay assignment no longer available.",403);}
  noteEvidence(s,a,{id:validId(entry.id),skill,source:"roleplay",score:entry.score,summary:entry.summary,details:entry.details,taskId},now);
  if(taskId)completeFromEvidence(s,a,s.tasks.find(t=>t.id===taskId),now,"Roleplay completed and scored.");
  s.version++;return s;
}
function completeFromEvidence(s,a,t,now,note){
  const cycle=occurrence(t,dateNow(now));
  if(!s.completions.some(c=>c.taskId===t.id&&c.userId===a.id&&c.cycle===cycle))s.completions.push({taskId:t.id,userId:a.id,cycle,completedAt:now,note});
}
const checkedTargets=(s,a,ids)=>{
  const reps=allowedReps(s,a).map(m=>m.id);
  if(!Array.isArray(ids)||!ids.length||ids.length>75||ids.some(id=>!reps.includes(id)))fail("Select authorized active salespeople.",403);
  return uniq(ids);
};
const targetTeams=(s,a,ids,role)=>{
  if(!Array.isArray(ids)||ids.length>10||ids.some(id=>!s.teams.some(t=>t.id===id)||!canTeam(a,id)))fail("Choose authorized teams.",403);
  if(role==="admin"&&ids.length!==0)fail("GM/GSM access is dealership-wide.");
  if(role==="rep"&&ids.length!==1)fail("Select exactly one salesperson team.");
  if(role==="manager"&&ids.length<1)fail("Select at least one manager team.");
  return uniq(ids);
};
export function applyCommand(state,actorId,cmd,ctx){
  if(!cmd||typeof cmd!=="object"||Array.isArray(cmd))fail("Invalid command.");
  const s=clone(state),a=actorFor(s,actorId),now=ctx.now,today=dateNow(now),id=()=>validId(ctx.id()),bank=ctx.questionBank||QUESTION_BANK;
  let result=null;
  switch(cmd.type){
    case "daily.start":
    case "daily.reflect":
    case "daily.remember":
    case "daily.clearMemory":
    case "daily.confirmActivity":
      applyDailyCoach(s,a,cmd,now,{fail,canManage,isManager,profile:skillProfile(s.assessments,a.id,now)});break;
    case "prospecting.report":
    case "prospecting.targets":
    case "prospecting.goals":
      applyProspecting(s,a,cmd,now,{fail,canManage,isManager});break;
    case "profile.update":{
      ensureAdmin(a);const p=cmd.profile||{};const kind=oneOf(p.kind,["Franchise","Independent","Dealer group location"]);
      const segments=strArray(p.segments,2,10);if(!segments.length||segments.some(x=>!["new","used"].includes(x)))fail("Select new, used, or both.");
      const makes=strArray(p.makes,30,50);
      s.profile={name:clean(p.name,100),kind,segments,makes,frequency:oneOf(p.frequency,["daily","weekly","monthly"]),process:optional(p.process,2000),guidelines:optional(p.guidelines,2000)};
      if(cmd.adminTitle!==undefined)a.title=checkedTitle("admin",cmd.adminTitle);
      if(cmd.setupTeams===true){
        const templates=[...(segments.includes("new")?[["New Car Sales","new","sales"]]:[]),...(segments.includes("used")?[["Used Car Sales","used","sales"]]:[]),...(cmd.enableBDC===true?[["BDC","both","bdc"]]:[])];
        for(const [name,segment,department] of templates){if(s.teams.length>=30)fail("Team limit reached.");if(!s.teams.some(t=>t.segment===segment&&(t.department||"sales")===department))s.teams.push({id:id(),name,segment,department});}
      }
      activity(s,a,"Profile updated",s.profile.name,now);break;}
    case "team.create":{
      ensureAdmin(a);if(s.teams.length>=30)fail("Team limit reached.");const name=clean(cmd.name,80);if(s.teams.some(t=>t.name.toLowerCase()===name.toLowerCase()))fail("Team already exists.");
      s.teams.push({id:id(),name,segment:oneOf(cmd.segment,["new","used","both"]),department:oneOf(cmd.department||"sales",["sales","bdc"])});activity(s,a,"Team created",name,now);break;}
    case "member.assign":{
      ensureAdmin(a);const m=s.members.find(m=>m.id===cmd.memberId&&m.active);if(!m||m.role==="admin")fail("Member cannot be reassigned.");
      m.teamIds=targetTeams(s,a,cmd.teamIds,m.role);m.title=checkedTitle(m.role,cmd.title||titleFor(m));checkTitleTeams(s,m.title,m.teamIds);activity(s,a,"Team assignment updated",m.name,now);break;}
    case "member.deactivate":{
      ensureAdmin(a);const m=s.members.find(m=>m.id===cmd.memberId&&m.active);if(!m||m.id===a.id||(m.role==="admin"&&(m.id===primaryAdmin(s)||a.id!==primaryAdmin(s))))fail("Member cannot be removed.");
      m.active=false;activity(s,a,"Member deactivated",m.name,now);break;}
    case "member.invite":{
      ensureManager(a);if(s.invites.filter(i=>i.status==="pending"&&i.expiresAt>now).length>=75)fail("Pending invitation limit reached.");const role=oneOf(cmd.role,["admin","manager","rep"]);
      if(role==="manager"&&!isAdmin(a))fail("Only the general manager can invite managers.",403);
      if(role==="admin"&&a.id!==primaryAdmin(s))fail("Only the primary GM/GSM can invite a dealership administrator.",403);
      const title=checkedTitle(role,cmd.title);
      const name=clean(cmd.name,100),email=clean(cmd.email,254).toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail("Enter a valid invitation email.");
      const teams=targetTeams(s,a,cmd.teamIds,role);checkTitleTeams(s,title,teams);
      if(s.invites.some(i=>i.email===email&&i.status==="pending"&&i.expiresAt>now))fail("An active invitation already exists.");
      const invitationId=id(),secret=ctx.inviteSecret?.();if(!secret||!secret.hash||!secret.code)fail("Invitation service unavailable.",503);
      const expiresAt=new Date(new Date(now).getTime()+7*86400000).toISOString();
      s.invites.push({id:invitationId,email,name,role,title,teamIds:teams,status:"pending",hash:secret.hash,expiresAt,createdBy:a.id});
      result={invitationCode:secret.code,expiresAt};activity(s,a,"Invitation created",name,now);break;}
    case "member.revokeInvite":{
      ensureManager(a);const i=s.invites.find(i=>i.id===cmd.inviteId&&i.status==="pending");if(!i||(!isAdmin(a)&&!(i.role==="rep"&&i.teamIds.every(t=>canTeam(a,t)))))fail("Invitation unavailable.",403);
      i.status="revoked";activity(s,a,"Invitation revoked",i.name,now);break;}
    case "plan.generate":{
      ensureManager(a);const assignees=checkedTargets(s,a,cmd.assignees),firstDate=isoDate(cmd.startDate);
      if(firstDate<today)fail("Development plan start must not be in the past.");
      if(s.tasks.filter(t=>!t.archived).length+assignees.length*3>500)fail("Assignment limit reached.");
      const cycle=firstDate.slice(0,7);let created=0;
      for(const uid of assignees){
        const planKey=cycle+":"+uid;
        if(s.tasks.some(t=>t.planKey===planKey))continue;
        const p=skillProfile(s.assessments,uid,now),priorities=p.priorities;
        const activities=[
          {skill:priorities[0],offset:1,type:"Knowledge check",title:"Baseline knowledge check"},
          {skill:priorities[1],offset:7,type:"Roleplay",title:"Targeted customer roleplay"},
          {skill:priorities[2],offset:28,type:"Manager follow-up",title:"30-day development review"}
        ];
        for(const x of activities)s.tasks.push({id:id(),title:x.title+" — "+x.skill.name,description:x.skill.drill,type:x.type,skill:x.skill.id,assignees:[uid],dueDate:addDays(firstDate,x.offset),repeat:"once",scriptId:null,moduleId:x.type==="Roleplay"?x.skill.moduleId:null,createdBy:a.id,createdAt:now,archived:false,planKey});
        created+=3;
      }
      if(!created)fail("A development plan already exists for these people in this calendar month.",409);
      activity(s,a,"Development plan generated",created+" assignments",now);result={created};break;}
    case "task.create":{
      ensureManager(a);if(s.tasks.filter(t=>!t.archived).length>=500)fail("Assignment limit reached.");
      const type=oneOf(cmd.taskType,TASK_TYPES),assignees=checkedTargets(s,a,cmd.assignees),dueDate=isoDate(cmd.dueDate);
      if(dueDate<today)fail("Due date cannot be in the past.");
      const repeat=oneOf(cmd.repeat,Object.keys(PERIODS)),skillId=oneOf(cmd.skill,SKILLS.map(s=>s.id));
      let scriptId=null,moduleId=null,segment="universal",make="",objectionFocus="auto";
      if(type==="Roleplay"){
        if(!Number.isInteger(cmd.moduleId)||MODULE_SKILL[cmd.moduleId]!==skillId)fail("Choose a matching curriculum scenario.");moduleId=cmd.moduleId;
        segment=oneOf(cmd.segment||"universal",["universal","new","used","manufacturer"]);
        if(segment==="manufacturer"){make=clean(cmd.make,50);if(!s.profile.segments.includes("new")||!s.profile.makes.includes(make))fail("Select a configured manufacturer.");}
        else if(segment!=="universal"&&!s.profile.segments.includes(segment))fail("Training track not configured.");
      }
      if(type==="Objection drill"){
        if(skillId!=="objections")fail("Objection drills use the objection-handling competency.");
        objectionFocus=oneOf(cmd.objectionFocus||"auto",["auto",...Object.keys(OBJECTION_SKILLS)]);
        segment=oneOf(cmd.segment||"universal",Object.keys(OBJECTION_TRACKS));
        make=validateObjectionTrack(s,segment,cmd.make||"");
        if(objectionFocus!=="auto"&&!availableFocus("adaptive",segment).includes(objectionFocus))fail("Choose a focus supported for this context.");
      }
      if(type==="Script review"){const sc=s.scripts.find(x=>x.id===cmd.scriptId&&x.status==="approved"&&visibleScript(a,x));if(!sc||(sc.teamId&&assignees.some(id=>!s.members.find(m=>m.id===id).teamIds.includes(sc.teamId))))fail("Select an approved script visible to all assignees.");scriptId=sc.id;}
      const title=clean(cmd.title,120);
      s.tasks.push({id:id(),title,description:optional(cmd.description,2000),type,skill:skillId,assignees,dueDate,repeat,scriptId,moduleId,segment,make,objectionFocus,createdBy:a.id,createdAt:now,archived:false});
      activity(s,a,"Assignment created",title,now);break;}
    case "task.archive":{
      const t=s.tasks.find(t=>t.id===cmd.taskId&&!t.archived);if(!t||(!isAdmin(a)&&!(isManager(a)&&t.createdBy===a.id&&t.assignees.every(id=>allowedReps(s,a).some(x=>x.id===id)))))fail("Assignment unavailable.",403);
      t.archived=true;activity(s,a,"Assignment archived",t.title,now);break;}
    case "task.complete":{
      const t=s.tasks.find(t=>t.id===cmd.taskId&&!t.archived&&has(t.assignees,a.id));
      if(!t||a.role!=="rep")fail("Assignment unavailable.",403);
      if(["Knowledge check","Roleplay","Objection drill"].includes(t.type))fail("Complete the scored activity first.");
      if(t.type==="Script review"&&!s.scripts.some(x=>x.id===t.scriptId&&x.status==="approved"&&visibleScript(a,x)))fail("Approved script is unavailable.");
      completeFromEvidence(s,a,t,now,optional(cmd.note,500));break;}
    case "post.create":{
      if(s.posts.filter(p=>!p.archived).length>=2000)fail("Active message board limit reached; archive old material.");
      if(s.posts.length>=2500)s.posts=s.posts.filter(p=>!p.archived);
      const channel=oneOf(cmd.channel,CHANNELS.map(c=>c.id));
      let teamId=cmd.teamId||null,recipientId=null;
      if(channel==="coaching"){
        teamId=null;recipientId=a.role==="rep"?a.id:validId(cmd.recipientId);
        const person=s.members.find(m=>m.id===recipientId&&m.active&&m.role==="rep");
        if(!person||(a.id!==recipientId&&!canManage(a,person)))fail("Private coaching recipient unavailable.",403);
      }else{
        if(teamId!==null){getTeam(s,teamId);if(!canTeam(a,teamId))fail("Team unavailable.",403);}
        if((teamId===null&&!isAdmin(a))||(channel==="announcements"&&!isManager(a)))fail("Choose your team or contact your manager.",403);
      }
      const title=clean(cmd.title,120),body=clean(cmd.body,3000);
      s.posts.unshift({id:id(),authorId:a.id,channel,teamId,recipientId,title,body,at:now,pinned:isManager(a)&&cmd.pinned===true,requiresAck:isManager(a)&&cmd.requiresAck===true,acknowledgedBy:[],replies:[]});
      // Never put private coaching content into a general activity feed.
      if(channel!=="coaching")activity(s,a,"Message posted",title,now);break;}
    case "post.archive":{
      const p=s.posts.find(p=>p.id===cmd.postId);if(!visiblePost(s,a,p)||!isManager(a)||(!isAdmin(a)&&p.authorId!==a.id))fail("Message unavailable.",403);
      p.archived=true;if(p.channel!=="coaching")activity(s,a,"Message archived",p.title,now);break;}
    case "post.reply":{
      const p=s.posts.find(p=>p.id===cmd.postId);if(!visiblePost(s,a,p))fail("Message unavailable.",403);
      if(p.replies.length>=100)fail("Thread reply limit reached.");
      p.replies.push({id:id(),authorId:a.id,body:clean(cmd.body,2000),at:now});break;}
    case "post.ack":{
      const p=s.posts.find(p=>p.id===cmd.postId);if(!visiblePost(s,a,p)||!p.requiresAck)fail("Acknowledgment unavailable.",403);
      if(!p.acknowledgedBy.includes(a.id))p.acknowledgedBy.push(a.id);break;}
    case "script.save":{
      ensureManager(a);const existing=cmd.scriptId?s.scripts.find(p=>p.id===cmd.scriptId):null;
      if(cmd.scriptId&&(!existing||!scriptAllowed(a,existing)))fail("Script unavailable.",403);
      if(!existing&&s.scripts.length>=200)fail("Playbook limit reached.");
      let teamId=cmd.teamId||null;if(teamId!==null){getTeam(s,teamId);if(!canTeam(a,teamId))fail("Team unavailable.",403);}else ensureAdmin(a);
      const segment=oneOf(cmd.segment,["universal","new","used","manufacturer"]),make=segment==="manufacturer"?clean(cmd.make,50):"";
      if(make&&!s.profile.makes.includes(make))fail("Select a make in dealership settings.");
      const data={title:clean(cmd.title,120),body:clean(cmd.body,4000),category:oneOf(cmd.category,SCRIPT_CATEGORIES),teamId,segment,make,source:optional(cmd.source,300)};
      // Editing always produces a draft version; only explicit approval enables AI grounding.
      if(existing){existing.versions.push({version:existing.version,title:existing.title,body:existing.body,category:existing.category,teamId:existing.teamId,segment:existing.segment,make:existing.make,source:existing.source,status:existing.status,at:existing.updatedAt});
        existing.versions=existing.versions.slice(-10);Object.assign(existing,data,{version:existing.version+1,status:"draft",updatedBy:a.id,updatedAt:now,approvedBy:null,approvedAt:null});
      }else s.scripts.unshift({id:id(),...data,version:1,status:"draft",versions:[],createdBy:a.id,updatedBy:a.id,updatedAt:now,approvedBy:null,approvedAt:null});
      activity(s,a,"Playbook draft saved",data.title,now);break;}
    case "script.approve":{
      const p=s.scripts.find(p=>p.id===cmd.scriptId);if(!p||!scriptAllowed(a,p)||p.status!=="draft")fail("Draft unavailable.",403);
      if(p.category==="Product facts"&&(!p.source||p.segment!=="manufacturer"||!p.make))fail("Manufacturer facts require a selected make and verified source reference.");
      p.status="approved";p.approvedBy=a.id;p.approvedAt=now;activity(s,a,"Playbook approved",p.title,now);break;}
    case "script.archive":{
      const p=s.scripts.find(p=>p.id===cmd.scriptId);if(!p||!scriptAllowed(a,p))fail("Script unavailable.",403);
      p.status="archived";activity(s,a,"Playbook archived",p.title,now);break;}
    case "adaptive.start":
    case "adaptive.answer":{
      const out=adaptiveCommand(s,a.id,cmd,ctx);
      return out;
    }
    case "assessment.start":{
      if(a.role!=="rep")fail("Select a salesperson account for practice.",403);
      const skillId=oneOf(cmd.skill,SKILLS.map(s=>s.id));let taskId=null;
      if(cmd.taskId){const t=s.tasks.find(t=>t.id===cmd.taskId&&!t.archived&&t.type==="Knowledge check"&&t.skill===skillId&&has(t.assignees,a.id));if(!t)fail("Assessment assignment unavailable.",403);taskId=t.id;}
      s.challenges=s.challenges.filter(c=>!c.usedAt&&c.expiresAt>now);
      if(s.challenges.filter(c=>c.userId===a.id).length>=3)fail("Complete an open assessment first.");
      const candidates=bank.filter(q=>q.skill===skillId);if(candidates.length<3)fail("Assessment content unavailable.",503);
      const challengeId=id();const offset=challengeId.split("").reduce((n,c)=>n+c.charCodeAt(0),0)%candidates.length;
      const selected=[0,1,2].map(n=>candidates[(offset+n)%candidates.length].id);
      const challenge={id:challengeId,skill:skillId,taskId,userId:a.id,questionIds:selected,createdAt:now,expiresAt:new Date(new Date(now).getTime()+30*60000).toISOString(),usedAt:null};
      s.challenges.push(challenge);result={challenge:publicChallenge(challenge,bank)};break;}
    case "assessment.submit":{
      const c=s.challenges.find(c=>c.id===cmd.challengeId&&c.userId===a.id&&!c.usedAt&&c.expiresAt>now);
      if(!c||a.role!=="rep")fail("Assessment expired or already submitted.",409);
      if(!Array.isArray(cmd.answers)||cmd.answers.length!==c.questionIds.length||cmd.answers.some(x=>!Number.isInteger(x)||x<0||x>2))fail("Answer every question.");
      let hits=0;const details=c.questionIds.map((qid,i)=>{const q=bank.find(q=>q.id===qid);if(!q)fail("Assessment content changed; start again.",409);const correct=q.correct===cmd.answers[i];if(correct)hits++;return {prompt:q.prompt,selected:q.options[cmd.answers[i]],correctAnswer:q.options[q.correct],correct,rationale:q.rationale};});
      const score=Math.round(hits/details.length*100);c.usedAt=now;
      noteEvidence(s,a,{id:c.id,skill:c.skill,score,source:"knowledge",summary:hits+" / "+details.length+" correct",details,taskId:c.taskId},now);
      if(c.taskId){const t=s.tasks.find(t=>t.id===c.taskId&&!t.archived);if(t)completeFromEvidence(s,a,t,now,"Knowledge check submitted.");}
      result={assessment:{score,skill:c.skill,details}};break;}
    default:fail("Unknown command.");
  }
  s.version++;return {state:s,result};
}
export function validateObjectionTrack(state,track,make){
 if(!Object.hasOwn(OBJECTION_TRACKS,track))fail("Choose a valid training context.");
 if(track==="manufacturer"){
  if(typeof make!=="string"||!state.profile?.makes?.includes(make)||!state.profile?.segments?.includes("new"))fail("Select a configured manufacturer.");
  return make;
 }
 if(["new","used"].includes(track)&&!state.profile?.segments?.includes(track))fail("Training track not configured.");
 return "";
}
export function adaptiveStartSpec(state,userId,cmd,{academyOnly=false,now=new Date().toISOString()}={}){
 const a=actorFor(state,userId),taskId=cmd.taskId||null;
 const task=taskId&&state.tasks.find(t=>t.id===taskId&&t.type==="Objection drill"&&!t.archived&&t.assignees.includes(userId));
 if(taskId&&(!task||a.role!=="rep"||academyOnly))fail("Objection assignment unavailable.",403);
 if(task&&taskStatus(state,task,userId,dateNow(now)).complete)fail("This assignment cycle is already complete.",409);
 const track=task?task.segment||"universal":cmd.track||"universal",make=task?task.make||"":cmd.make||"";
 if(academyOnly&&track!=="universal")fail("Academy practice uses universal scenarios.",403);
 if(typeof track!=="string"||typeof make!=="string")fail("Invalid training context.");
 const difficulty=task?"adaptive":oneOf(cmd.difficulty||"adaptive",["adaptive","beginner","intermediate","advanced"]);
 const focus=task?task.objectionFocus||"auto":oneOf(cmd.focus||"auto",["auto",...Object.keys(OBJECTION_SKILLS)]);
 if(focus!=="auto"&&!availableFocus(difficulty,track).includes(focus))fail("Choose a focus available in this context.");
 const progress=state.objectionProgress?.find(p=>p.userId===userId);
 const cycle=task?occurrence(task,dateNow(now)):null;
 return {taskId,cycle,track,make:validateObjectionTrack(state,track,make),difficulty,focus,progress};
}
export function adaptiveCommand(state,userId,cmd,ctx){
 const a=actorFor(state,userId),s=clone(state),now=ctx.now,id=ctx.id;
 const old=s.objectionProgress||[];
 const progress=old.find(p=>p.userId===userId)||{userId,level:"beginner",history:[],active:null};
 // Profile and pending answer keys remain private; workspaceView exposes aggregates only.
 if(cmd.type==="adaptive.start"){
  const spec=adaptiveStartSpec(s,userId,cmd,{academyOnly:ctx.academyOnly,now});
  if(progress.history.filter(h=>h.at.slice(0,10)===dateNow(now)).length>=40)fail("Daily practice limit reached. Try again tomorrow.",429);
  const caseData=ctx.generatedCase||nextAdaptiveCase(progress,spec);
  const challenge={id:id(),caseData,stage:0,hits:0,done:false,taskId:spec.taskId,cycle:spec.cycle,expiresAt:new Date(new Date(now).getTime()+30*60000).toISOString()};
  progress.active=challenge;s.objectionProgress=[...old.filter(p=>p.userId!==userId),progress];s.version++;
  return {state:s,result:{challenge:visibleAdaptiveChallenge(challenge),profile:adaptiveProfile(progress)}};
 }
 if(cmd.type!=="adaptive.answer")fail("Unknown objection command.");
 const c=progress.active;
 if(!c||c.id!==cmd.challengeId||c.done||c.expiresAt<=now||cmd.stage!==c.stage)fail("Objection challenge expired or answered. Start a new session.",409);
 if(!Number.isInteger(cmd.selected)||cmd.selected<0||cmd.selected>3)fail("Choose one response.");
 if(ctx.academyOnly&&(c.taskId||c.caseData.track!=="universal"))fail("Assignment unavailable.",403);
 const wasTask=c.taskId&&s.tasks.find(t=>t.id===c.taskId&&t.type==="Objection drill"&&!t.archived&&t.assignees.includes(userId));
 if(c.taskId&&(!wasTask||a.role!=="rep"||occurrence(wasTask,dateNow(now))!==c.cycle))fail("Assignment cycle unavailable.",409);
 const {feedback,next}=answerAdaptiveChallenge(c,cmd.selected);
 progress.active=next;
 let summary=null;
 if(next.done){const data=c.caseData,score=next.hits*50;const entry={id:c.id,baseId:data.baseId,score,skill:data.skill,level:data.level,track:data.track,source:data.source,adaptive:data.adaptive,at:now};
  Object.assign(progress,advanceAdaptive(progress,entry));progress.active=null;
  if(wasTask)completeFromEvidence(s,a,wasTask,now,"Two-part objection drill completed: "+score+"%. Developmental practice, not certification.");
  summary={score,level:data.level,skill:data.skill,nextLevel:progress.level};
 }
 s.objectionProgress=[...old.filter(p=>p.userId!==userId),progress];s.version++;
 return {state:s,result:{feedback,challenge:visibleAdaptiveChallenge(next),profile:adaptiveProfile(progress),summary}};
}
export function approvedGrounding(state,userId,segment,make){
  const a=actorFor(state,userId);
  return state.scripts.filter(x=>x.status==="approved"&&visibleScript(a,x)&&
    (x.segment==="universal"||((segment==="new"||segment==="used")&&x.segment===segment)||(segment==="manufacturer"&&(x.segment==="new"||(x.segment==="manufacturer"&&!!make&&x.make===make)))))
    .slice(0,4).map(x=>({id:x.id,title:x.title,version:x.version,body:x.body.slice(0,900),source:x.source||""}));
}
export function taskCycleStats(view,now){
  const today=dateNow(now);let total=0,complete=0,overdue=0;
  for(const t of view.tasks.filter(t=>!t.archived))for(const uid of t.assignees){
    const status=taskStatus(view,t,uid,today);total++;if(status.complete)complete++;if(status.overdue)overdue++;
  }
  return {total,complete,overdue,rate:total?Math.round(complete*100/total):null};
}

// Called only by the trusted server after verified identity and invitation hash
// validation, or by the isolated fictional demo.
export function acceptInvitation(state,{invitationId,hash,userId,verifiedEmail},now){
  const s=clone(state),i=s.invites.find(x=>x.id===invitationId&&x.hash===hash&&x.status==="pending"&&x.expiresAt>now);
  if(!i||i.email!==verifiedEmail.toLowerCase())fail("Invitation unavailable or email does not match.",403);
  const existing=s.members.find(x=>x.id===userId);if(existing?.active)fail("Already a member.",409);
  if(i.teamIds.some(id=>!s.teams.some(t=>t.id===id)))fail("Invitation team no longer exists.",409);
  const m={id:validId(userId),name:i.name,role:i.role,title:titleFor(i),teamIds:i.teamIds,active:true};
  if(existing)Object.assign(existing,m);else s.members.push(m);
  i.status="accepted";i.acceptedAt=now;i.acceptedBy=userId;s.version++;return {state:s,member:m};
}
