import React,{useEffect,useRef,useState} from "react";
import {OBJECTION_SKILLS,OBJECTION_TRACKS,adaptiveProfile,availableFocus,visibleAdaptiveChallenge} from "../data/adaptiveObjections";
import {adaptiveCommand,isManager,canManage} from "../performance/domain";
import {trainingToolRequest} from "../performance/api";
import WrittenObjectionPractice from "./WrittenObjectionPractice";
const DEMO_KEY="ppc_academy_adaptive_v1",demoId="academy-demo";
const standalone=()=>{try{const stored=JSON.parse(localStorage.getItem(DEMO_KEY)||"null");if(stored?.locationId==="academy-demo")return stored;}catch{}return {locationId:"academy-demo",version:1,members:[{id:demoId,active:true,role:"rep",teamIds:[]}],profile:{segments:["new","used"],makes:[]},tasks:[],completions:[],objectionProgress:[]};};
const pretty=s=>s?s[0].toUpperCase()+s.slice(1):"Beginner";
const average=v=>v===null||v===undefined?"—":v+"%";

export default function ObjectionCrusher({token,locationId,isDemo=true,view,demoRun,assignment,onAssign,onReload}){
 const [difficulty,setDifficulty]=useState("adaptive"),[track,setTrack]=useState(assignment?.segment||"universal"),[make,setMake]=useState(assignment?.make||""),[focus,setFocus]=useState(assignment?.objectionFocus||"auto"),[mode,setMode]=useState("adaptive"),[profile,setProfile]=useState(()=>view?.objectionProfiles?.find(p=>p.userId===view.actor.id)||adaptiveProfile(null));
 const [challenge,setChallenge]=useState(null),[feedback,setFeedback]=useState(null),[next,setNext]=useState(null),[summary,setSummary]=useState(null),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false),localState=useRef(null);
 const manager=!!view&&isManager(view.actor),standaloneDemo=isDemo&&!demoRun;
 const contexts=Object.keys(OBJECTION_TRACKS).filter(k=>k==="universal"||(view?(k==="manufacturer"?view.profile.segments.includes("new")&&view.profile.makes.length:!["new","used"].includes(k)||view.profile.segments.includes(k)):standaloneDemo&&k!=="manufacturer"));
 const focusOptions=availableFocus(difficulty,track);
 useEffect(()=>{
  let alive=true;
  if(isDemo){
   if(standaloneDemo){localState.current=standalone();const p=localState.current.objectionProgress?.find(x=>x.userId===demoId);setProfile(adaptiveProfile(p));if(p?.active&&p.active.expiresAt>new Date().toISOString())setChallenge(visibleAdaptiveChallenge(p.active));}
   return;
  }
  trainingToolRequest(token,locationId,{action:"adaptive.profile"}).then(r=>{if(!alive)return;setProfile(r.profile);setEnabled(r.enabled);if(!assignment&&r.challenge&&!r.challenge.taskId)setChallenge(r.challenge);}).catch(e=>alive&&setError(e.message));
  return()=>{alive=false};
 },[isDemo,standaloneDemo,token,locationId,assignment]);
 function resetFeedback(){setFeedback(null);setNext(null);setSummary(null);setError("");}
 async function execute(action,data){
  if(isDemo){
   if(demoRun){const out=await demoRun({type:action,...data});if(!out)throw Error("Could not save demo practice.");return out.result;}
   const old=localState.current||standalone(),out=adaptiveCommand(old,demoId,{type:action,...data},{now:new Date().toISOString(),id:()=>crypto.randomUUID()});localState.current=out.state;try{localStorage.setItem(DEMO_KEY,JSON.stringify(out.state));}catch{}return out.result;
  }
  return trainingToolRequest(token,locationId,{action,...data});
 }
 async function start(ai=false){
  if(lock.current)return;lock.current=true;setBusy(true);resetFeedback();
  try{const result=await execute(ai?"adaptive.generate":"adaptive.start",{difficulty,track,make,focus,taskId:assignment?.id||null,...(ai?{requestId:crypto.randomUUID()}:{} )});
   setChallenge(result.challenge);setProfile(result.profile);
   if(result.enabled!==undefined)setEnabled(result.enabled);
  }catch(e){setError(e.message);}finally{lock.current=false;setBusy(false);}
 }
 async function choose(i){
  if(lock.current||feedback||!challenge)return;lock.current=true;setBusy(true);setError("");
  try{const result=await execute("adaptive.answer",{challengeId:challenge.id,stage:challenge.stage,selected:i});setFeedback(result.feedback);setNext(result.challenge);setSummary(result.summary);setProfile(result.profile);if(result.summary&&onReload)await onReload();}
  catch(e){setError(e.message);}finally{lock.current=false;setBusy(false);}
 }
 function advance(){if(next){setChallenge(next);setNext(null);setFeedback(null);}else setChallenge(null);}
 const recommendation=profile.recommendation&&OBJECTION_SKILLS[profile.recommendation];
 const teamProfiles=manager?(view.objectionProfiles||[]).filter(p=>view.members.some(m=>m.id===p.userId&&m.role==="rep"&&canManage(view.actor,m))):[];
 return <div className="tool-screen training-tool">
  <h2>Objection Crusher</h2><p className="muted">Practice a new customer conversation, handle the follow-up, and strengthen your weakest objection-handling skills.</p>
  {!assignment&&<div className="training-actions"><button className={"btn "+(mode==="adaptive"?"btn-primary":"btn-secondary")} onClick={()=>setMode("adaptive")}>Adaptive practice</button><button className={"btn "+(mode==="written"?"btn-primary":"btn-secondary")} onClick={()=>setMode("written")}>Written-response coaching</button></div>}
  {mode==="written"?<WrittenObjectionPractice isDemo={isDemo} token={token} locationId={locationId}/>:<>
   <section className="script-output">
    <div className="training-fields"><div><small className="muted">Current adaptive level</small><h3>{pretty(profile.level)}</h3></div><div><small className="muted">Conversations completed</small><h3>{profile.completed}</h3></div><div><small className="muted">Recent accuracy</small><h3>{average(profile.average)}</h3></div></div>
    <p className="muted">{recommendation?"Coach recommendation: concentrate on "+recommendation+".":"Complete practice conversations to discover your development priorities."}</p>
    <p className="muted">Three consecutive strong conversations at your current level unlock the next level. Two difficult conversations bring the level down for more practice.</p>
   </section>
   {assignment&&<section className="script-output"><strong>Assigned drill: {assignment.title}</strong><p>{assignment.description}</p><small className="muted">Complete both customer responses to finish this assignment.</small></section>}
   {!challenge&&(!summary||!assignment)&&<section className="script-output">
    <h3>Start a conversation</h3>
    <div className="training-fields"><label className="script-builder-field">Difficulty<select disabled={busy||!!assignment} value={difficulty} onChange={e=>{setDifficulty(e.target.value);setFocus("auto")}}><option value="adaptive">Adaptive (recommended)</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
     <label className="script-builder-field">Training context<select disabled={busy||!!assignment} value={track} onChange={e=>{setTrack(e.target.value);setMake("");setFocus("auto")}}>{contexts.map(k=><option value={k} key={k}>{OBJECTION_TRACKS[k]}</option>)}</select></label>
     {track==="manufacturer"&&<label className="script-builder-field">Make<select disabled={busy||!!assignment} value={make} onChange={e=>setMake(e.target.value)}><option value="">Choose make</option>{view?.profile.makes.map(m=><option key={m}>{m}</option>)}</select></label>}
     <label className="script-builder-field">Skill focus<select disabled={busy||!!assignment} value={focus} onChange={e=>setFocus(e.target.value)}><option value="auto">Personalized (recommended)</option>{focusOptions.map(k=><option value={k} key={k}>{OBJECTION_SKILLS[k]}</option>)}</select></label></div>
    <div className="training-actions"><button className="btn btn-primary" disabled={busy||(track==="manufacturer"&&!make)} onClick={()=>start(false)}>{busy?"Preparing…":"Start adaptive practice"}</button>{enabled&&!isDemo&&<button className="btn btn-secondary" disabled={busy||(track==="manufacturer"&&!make)} onClick={()=>start(true)}>Generate fresh AI scenario</button>}</div>
    <small className="muted">{enabled?"Curated adaptive practice is always available. Fresh AI scenarios count toward your AI allowance.":"Curated adaptive practice · live AI generation off. Scenarios and difficulty adapt without API costs."}</small>
   </section>}
   {challenge&&<section className="script-output">
    <div className="training-fields"><span>{pretty(challenge.level)} · {OBJECTION_SKILLS[challenge.skill]}</span><span className="muted">Customer response {challenge.stage+1} of 2</span></div>
    <p className="muted">{challenge.context}</p>{challenge.reaction&&<p className="muted">{challenge.reaction}</p>}
    <h3 className="quiz-question">“{challenge.objection}”</h3>
    <div className="quiz-options">{challenge.choices.map((choice,i)=><button key={i} className={"quiz-option"+(feedback?(feedback.options[i].best?" correct":feedback.options[i].selected?" incorrect":""):"")} disabled={busy||!!feedback} onClick={()=>choose(i)}>{choice}</button>)}</div>
    {feedback&&<div className="quiz-feedback"><h4>{feedback.correct?"Strongest response":"Review the stronger approach"}</h4><ul className="training-feedback">{feedback.options.map((o,i)=><li key={i}><strong>{o.best?"Best response":o.selected?"Your response":"Alternative"}:</strong> {o.text}<p>{o.feedback}</p></li>)}</ul><button className="btn btn-primary" onClick={advance}>{next?"Continue conversation":"See results"}</button></div>}
    {!feedback&&!assignment&&<button className="btn btn-secondary" disabled={busy} onClick={()=>{setChallenge(null);resetFeedback();}}>Choose another practice</button>}
   </section>}
   {summary&&!challenge&&<section className="script-output"><h3>Conversation complete · {summary.score}%</h3><p>{OBJECTION_SKILLS[summary.skill]} · {pretty(summary.level)}</p><p className="muted">{summary.score===100?"Both responses were strong.":summary.score===50?"One response needs development.":"Review the explanations before your next attempt."} {summary.nextLevel!==summary.level?"Your adaptive level is now "+pretty(summary.nextLevel)+".":""}</p>{assignment&&<p role="status">Assignment completed.</p>}</section>}
   <section className="script-output"><h3>Skill development</h3><div className="ad-skill-grid">{profile.skills.map(s=><div key={s.id}><strong>{s.name}</strong><span>{average(s.score)} · {s.count} practiced</span></div>)}</div>{profile.recent.length>0&&<details><summary>Recent conversations</summary>{profile.recent.map(r=><p className="muted" key={r.id}>{OBJECTION_SKILLS[r.skill]} · {pretty(r.level)} · {r.score}% · {r.source==="ai"?"AI scenario":"Curated"}</p>)}</details>}</section>
  </>}
  {manager&&<section className="script-output"><h3>Team objection development</h3><p className="muted">Developmental practice, separate from Academy certification and the Performance competency score.</p>{teamProfiles.length?teamProfiles.map(p=><div className="training-draft" key={p.userId}><strong>{view.members.find(m=>m.id===p.userId)?.name}</strong><p className="muted">{pretty(p.level)} · {p.completed} conversations · {average(p.average)} recent accuracy</p><p>{p.recommendation?"Priority: "+OBJECTION_SKILLS[p.recommendation]:"No measured weakness yet."}</p><button className="btn btn-secondary" onClick={()=>onAssign?.(p.userId,p.recommendation||"auto")}>Assign targeted drill</button></div>):<p className="muted">No assigned team members yet.</p>}</section>}
  {error&&<p className="training-error" role="alert">{error}</p>}
 </div>;
}
