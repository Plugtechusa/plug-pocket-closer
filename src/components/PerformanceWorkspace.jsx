import React,{useEffect,useRef,useState} from "react";
import {isManager,isAdmin,canManage,titleFor} from "../performance/domain";
import {demoActors,demoView,demoCommand,resetDemo,demoAccept,DEMO_NOTICE,isSignupDemo,restoreStandardDemo} from "../performance/demo";
import {performanceRequest,signOutPerformance} from "../performance/api";
import VerifiedSignIn from "./VerifiedSignIn";
import CommercialWorkspace from "./CommercialWorkspace";
import Overview from "../performance/Overview";
import ProspectingCenter from "../performance/ProspectingCenter";
import DailyCoach from "../performance/DailyCoach";
import {SKILLS} from "../performance/learning";
import Team from "../performance/Team";
import Assignments from "../performance/Assignments";
import Board from "../performance/Board";
import Playbook from "../performance/Playbook";
import Settings from "../performance/Settings";
import Practice from "../performance/Practice";
import ScriptBuilder from "./ScriptBuilder";
import ObjectionCrusher from "./ObjectionCrusher";
import "../performance/performance.css";

export default function PerformanceWorkspace({initialMode="demo",initialAuthForm="login"}){
  const [mode,setMode]=useState(initialMode==="verified"?"verified":"demo"),[actorId,setActorId]=useState("demo-gm"),[view,setView]=useState(()=>initialMode==="verified"?null:demoView("demo-gm"));
  const [token,setToken]=useState(null),[locations,setLocations]=useState([]),[locationId,setLocationId]=useState("");
  const [commercial,setCommercial]=useState(false);
  const [tab,setTab]=useState("overview"),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
  const [preselect,setPreselect]=useState(null),[practice,setPractice]=useState(null),[selectedScript,setSelectedScript]=useState(null),[inviteCode,setInviteCode]=useState(""),[revision,setRevision]=useState(0);
  const [scriptDraft,setScriptDraft]=useState(null);
  const lock=useRef(false),generation=useRef(0);
  const isDemo=mode==="demo";
  function navigate(next){setError("");setNotice("");if(next!=="assignments")setPreselect(null);if(next!=="practice")setPractice(null);if(next!=="playbook"){setSelectedScript(null);setScriptDraft(null);}setTab(next);setRevision(v=>v+1);}
  function switchDemo(id="demo-gm"){void signOutPerformance();setCommercial(false);generation.current++;setMode("demo");setToken(null);setLocations([]);setLocationId("");setActorId(id);setView(demoView(id));navigate("overview");}
  function switchVerified(){void signOutPerformance();setCommercial(false);generation.current++;setMode("verified");setView(null);setToken(null);setLocations([]);setLocationId("");navigate("overview");}
  async function refreshLocations(accessToken){const data=await performanceRequest(accessToken,"locations");setLocations(data.locations);return data.locations;}
  async function loadLocation(accessToken,id){const data=await performanceRequest(accessToken,"view",{locationId:id});setView(data.view);setLocationId(id);navigate(data.view.actor.role==="rep"?"today":isAdmin(data.view.actor)&&data.view.teams.length===0?"settings":"overview");}
  async function authenticate(accessToken){setToken(accessToken);setCommercial(true);try{const list=await refreshLocations(accessToken);if(list.length)await loadLocation(accessToken,list[0].id);}catch(e){setError(e.message);}}
  async function reload(){
    if(isDemo)setView(demoView(actorId));
    else if(token&&locationId){const data=await performanceRequest(token,"view",{locationId});setView(data.view);}
  }
  useEffect(()=>{
    if(isDemo||!token||!locationId)return;
    const timer=setInterval(()=>{
      if(lock.current)return;
      const current=generation.current;
      performanceRequest(token,"view",{locationId}).then(data=>{if(current===generation.current&&!lock.current)setView(data.view)}).catch(()=>{});
    },30000);
    return ()=>clearInterval(timer);
  },[isDemo,token,locationId]);
  async function run(cmd){
    if(lock.current)return null;lock.current=true;setBusy(true);setError("");setNotice("");
    const current=generation.current;
    try{const out=isDemo?demoCommand(actorId,cmd):await performanceRequest(token,"command",{locationId,command:cmd});
      if(current!==generation.current)return null;
      setView(out.view);setNotice("Saved.");return out;
    }catch(e){if(current===generation.current)setError(e.message||"Unable to save your changes.");return null;}
    finally{lock.current=false;setBusy(false);}
  }
  async function redeem(e){e.preventDefault();setBusy(true);setError("");try{await performanceRequest(token,"redeem",{code:inviteCode.trim()});setInviteCode("");const list=await refreshLocations(token);if(list.length)await loadLocation(token,list[0].id);setNotice("Invitation accepted.");}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function acceptDemo(id){try{const out=demoAccept(actorId,id);setView(out.view);setNotice("Fictional member added. Change demo role to try their account.");}catch(e){setError(e.message);}}
  function chooseDrill(skill,userId){if(isManager(view.actor)){setPreselect({skill,userId});setTab("assignments");setRevision(v=>v+1);}else{setPractice({skill});setTab("practice");setRevision(v=>v+1);}}
  function focusTraining(skill,kind){if(kind==="objections"){setPractice(null);setTab("objections");setRevision(v=>v+1);return;}setPractice({skill,education:kind==="roleplay"?{moduleId:SKILLS.find(s=>s.id===skill)?.moduleId||2,track:"universal"}:null});setTab("practice");setRevision(v=>v+1);}
  function openTask(task){if(task.type==="Objection drill"){setPractice({assignment:task});setTab("objections");setRevision(v=>v+1);return;}setPractice({assignment:task,skill:task.skill});setTab("practice");setRevision(v=>v+1);}
  function openScript(scriptId,taskId){setScriptDraft(null);setSelectedScript({scriptId,taskId});setTab("playbook");setRevision(v=>v+1);}
  function launchEducation(drill){if(isManager(view.actor)){setPreselect({title:drill.title,description:drill.objective+"\n"+drill.steps.join("\n")+"\nSuccess: "+drill.checkpoint,skill:drill.skill,taskType:"Roleplay",moduleId:drill.moduleId,segment:drill.track});setTab("assignments");setRevision(v=>v+1);}else{setPractice({skill:drill.skill,education:drill});setTab("practice");setRevision(v=>v+1);}}
  function assignPost(post){const assignees=view.members.filter(m=>m.role==="rep"&&canManage(view.actor,m)&&(!post.teamId||m.teamIds.includes(post.teamId))).map(m=>m.id);setPreselect({title:post.title,description:post.body.slice(0,2000),assignees});setTab("assignments");setRevision(v=>v+1);}
  if(!isDemo&&!token)return <VerifiedSignIn initialForm={initialAuthForm} onAuthenticated={authenticate} onDemo={()=>switchDemo()}/>;
  const selector=!isDemo&&token&&<div className="perf-panel"><div className="perf-heading"><label className="perf-inline">Dealership workspace<select value={locationId} disabled={busy} onChange={async e=>{setBusy(true);setError("");generation.current++;try{await loadLocation(token,e.target.value)}catch(err){setError(err.message)}finally{setBusy(false)}}}><option value="" disabled>Select location</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label><button className="btn btn-secondary perf-small" disabled={busy} onClick={switchVerified}>Sign out of workspace</button></div>
    <form className="perf-inline perf-wrap" onSubmit={redeem}><label>Redeem invitation<input value={inviteCode} onChange={e=>setInviteCode(e.target.value)} placeholder="Private invitation code"/></label><button className="btn btn-secondary" disabled={busy||!inviteCode.trim()}>Join Dealership</button></form></div>;
  if(!isDemo&&(commercial||!view))return <div className="perf-stack">{selector}<CommercialWorkspace token={token} teams={view?.teams||[]} teamLocationId={view?.locationId} onRefreshPerformance={async()=>{const list=await refreshLocations(token);if(list.length){await loadLocation(token,list[0].id);setCommercial(false);}}}/>{error&&<p role="alert" className="perf-error">{error}</p>}</div>;
  if(!view)return <div className="perf-stack">{selector}{error&&<p role="alert" className="perf-error">{error}</p>}<p>No assigned dealership yet. Ask your manager for an invitation tied to your verified email. <button className="link-btn" onClick={()=>switchDemo()}>Try the local demo instead</button></p></div>;
  const manager=isManager(view.actor),admin=isAdmin(view.actor);
  const tabs=[...(!manager?[["today","Today"]]:[]),["overview",manager?"Dashboard":"My Progress"],["prospecting","Prospecting"],["team","Team"],["assignments",manager?"Assignments":"My Tasks"],...(!manager?[["practice","Practice"]]:[]),["board","Message Board"],["scripts","Script Builder"],["objections","Objection Crusher"],["playbook","Playbook"],...(admin?[["settings","Settings"]]:[])];
  const role=titleFor(view.actor);
  return <div className="performance-workspace">
    <div className="perf-header"><div><div className="perf-kicker">POCKET CLOSER PERFORMANCE</div><h1>{view.profile.name}</h1><p>{view.actor.name} · {role}</p></div>
      {isDemo?<div className="perf-demo-control"><span className="perf-chip demo">DEMO WORKSPACE</span><label>Explore as<select value={actorId} disabled={busy} onChange={e=>switchDemo(e.target.value)}>{demoActors().map(a=><option key={a.id} value={a.id}>{a.name} — {titleFor(a)}</option>)}</select></label><div className="perf-actions"><button className="btn btn-secondary perf-small" onClick={switchVerified}>Verified sign in</button><button className="btn btn-secondary perf-small" onClick={()=>{if(window.confirm("Reset fictional demo data and changes?")){resetDemo();switchDemo();}}}>Reset demo</button></div></div>:
        <div className="perf-actions"><button className="btn btn-secondary perf-small" onClick={()=>setCommercial(true)}>Account &amp; Academy</button><button className="btn btn-secondary perf-small" onClick={async()=>{try{await reload();setNotice("Refreshed.")}catch(e){setError(e.message)}}}>Refresh</button></div>}
    </div>
    {isDemo&&isSignupDemo()&&<section className="perf-panel"><h3>Your new dealership setup</h3><p className="muted">Your selected departments have been created in a separate fictional workspace. No real employee accounts or subscriptions exist.</p><div className="perf-actions"><button className="btn btn-primary" onClick={()=>navigate("team")}>Set up team & invitations</button><button className="btn btn-secondary" onClick={()=>navigate("assignments")}>Create training assignment</button><button className="btn btn-secondary" onClick={()=>navigate("playbook")}>Build a playbook</button><button className="btn btn-secondary" onClick={()=>{restoreStandardDemo();switchDemo()}}>Return to sample dealership</button></div></section>}
    {isDemo&&<p className="perf-demo-note">{DEMO_NOTICE} For privacy, do not enter actual customer or employee information.</p>}
    {selector}
    <nav className="perf-tabs" aria-label="Performance navigation">{tabs.map(([id,label])=><button key={id} type="button" disabled={busy} className={"perf-tab "+(tab===id?"active":"")} aria-current={tab===id?"page":undefined} onClick={()=>navigate(id)}>{label}</button>)}</nav>
    {error&&<div role="alert" className="perf-error">{error}</div>}{notice&&<div role="status" className="perf-success">{notice}</div>}
    <div className="perf-content" key={tab+"-"+revision}>
      {tab==="today"&&!manager&&<DailyCoach view={view} run={run} busy={busy} token={token} isDemo={isDemo} onTraining={focusTraining} onProspecting={()=>navigate("prospecting")}/>}
      {tab==="overview"&&<Overview view={view} onDrill={chooseDrill} onNavigate={navigate}/>}
      {tab==="prospecting"&&<ProspectingCenter view={view} run={run} busy={busy} onDrill={chooseDrill} token={token} isDemo={isDemo}/>}
      {tab==="team"&&<Team view={view} run={run} busy={busy} isDemo={isDemo} acceptDemo={acceptDemo}/>}
      {tab==="assignments"&&<Assignments view={view} run={run} busy={busy} preselect={preselect} onPractice={openTask} onScript={openScript}/>}
      {tab==="practice"&&!manager&&<Practice view={view} run={run} busy={busy} token={token} isDemo={isDemo} assignment={practice?.assignment} skillInitial={practice?.skill} education={practice?.education} onReload={reload}/>}
      {tab==="board"&&<Board view={view} run={run} busy={busy} onAssign={assignPost}/>}
      {tab==="scripts"&&<ScriptBuilder token={token} locationId={view.locationId} isDemo={isDemo} demoKey={actorId} onUseInPlaybook={manager?draft=>{setScriptDraft(draft);setSelectedScript(null);navigate("playbook")}:undefined}/>}
      {tab==="objections"&&<ObjectionCrusher token={token} locationId={view.locationId} isDemo={isDemo} view={view} assignment={practice?.assignment?.type==="Objection drill"?practice.assignment:null} demoRun={isDemo?run:undefined} onReload={reload} onAssign={(userId,focus)=>{setPreselect({title:"Targeted objection-handling drill",description:"Complete a two-part adaptive customer conversation and review coaching feedback.",taskType:"Objection drill",skill:"objections",assignees:[userId],objectionFocus:focus,segment:"universal"});setTab("assignments");setRevision(v=>v+1);}}/>}
      {tab==="playbook"&&<Playbook initialDraft={scriptDraft} view={view} run={run} busy={busy} selectedScript={selectedScript?.scriptId} taskId={selectedScript?.taskId} onEducation={launchEducation}/>}
      {tab==="settings"&&admin&&<Settings view={view} run={run} busy={busy} onTeam={()=>navigate("team")}/>}
    </div>
  </div>;
}
