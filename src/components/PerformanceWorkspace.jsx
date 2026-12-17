import React,{useEffect,useRef,useState} from "react";
import {isManager,isAdmin,canManage,titleFor} from "../performance/domain";
import {demoActors,demoView,demoCommand,resetDemo,demoAccept,DEMO_NOTICE} from "../performance/demo";
import {performanceConfigured,signInPerformance,registerPerformance,performanceRequest} from "../performance/api";
import Overview from "../performance/Overview";
import Team from "../performance/Team";
import Assignments from "../performance/Assignments";
import Board from "../performance/Board";
import Playbook from "../performance/Playbook";
import Settings from "../performance/Settings";
import Practice from "../performance/Practice";
import "../performance/performance.css";

function VerifiedSignIn({onAuthenticated,onDemo}){
  const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[signup,setSignup]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
  async function submit(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{if(signup){setNotice(await registerPerformance(email,password));setSignup(false);}else {const session=await signInPerformance(email,password);await onAuthenticated(session.accessToken);}setPassword("");}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <section className="perf-panel perf-auth"><h2>{signup?"Create verified account":"Dealership sign in"}</h2><p className="muted">Use your verified dealership invitation email. This is separate from the offline Academy demo account.</p>
    {!performanceConfigured?<div className="notice-banner">Verified sign-in and the Performance API are not connected in this build. Demo workspace is available.</div>:
    <form className="perf-form" onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required autoComplete={signup?"new-password":"current-password"} minLength={signup?8:undefined} value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="btn btn-primary" disabled={busy}>{signup?"Create account":"Sign in"}</button></form>}
    {notice&&<p role="status" className="notice-banner">{notice}</p>}{error&&<p role="alert" className="perf-error">{error}</p>}
    {performanceConfigured&&<button className="btn btn-secondary" onClick={()=>setSignup(!signup)}>{signup?"Back to sign in":"Invited? Create account"}</button>}<button className="btn btn-secondary" onClick={onDemo}>Explore Demo Workspace</button>
  </section>;
}
export default function PerformanceWorkspace({initialMode="demo"}){
  const [mode,setMode]=useState(initialMode==="verified"?"verified":"demo"),[actorId,setActorId]=useState("demo-gm"),[view,setView]=useState(()=>initialMode==="verified"?null:demoView("demo-gm"));
  const [token,setToken]=useState(null),[locations,setLocations]=useState([]),[locationId,setLocationId]=useState("");
  const [tab,setTab]=useState("overview"),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
  const [preselect,setPreselect]=useState(null),[practice,setPractice]=useState(null),[selectedScript,setSelectedScript]=useState(null),[inviteCode,setInviteCode]=useState(""),[revision,setRevision]=useState(0);
  const lock=useRef(false),generation=useRef(0);
  const isDemo=mode==="demo";
  function navigate(next){setError("");setNotice("");if(next!=="assignments")setPreselect(null);if(next!=="practice")setPractice(null);if(next!=="playbook")setSelectedScript(null);setTab(next);setRevision(v=>v+1);}
  function switchDemo(id="demo-gm"){generation.current++;setMode("demo");setToken(null);setLocations([]);setLocationId("");setActorId(id);setView(demoView(id));navigate("overview");}
  function switchVerified(){generation.current++;setMode("verified");setView(null);setToken(null);setLocations([]);setLocationId("");navigate("overview");}
  async function refreshLocations(accessToken){const data=await performanceRequest(accessToken,"locations");setLocations(data.locations);return data.locations;}
  async function loadLocation(accessToken,id){const data=await performanceRequest(accessToken,"view",{locationId:id});setView(data.view);setLocationId(id);navigate(isAdmin(data.view.actor)&&data.view.teams.length===0?"settings":"overview");}
  async function authenticate(accessToken){const list=await refreshLocations(accessToken);setToken(accessToken);if(list.length)await loadLocation(accessToken,list[0].id);}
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
  function openTask(task){setPractice({assignment:task,skill:task.skill});setTab("practice");setRevision(v=>v+1);}
  function openScript(scriptId,taskId){setSelectedScript({scriptId,taskId});setTab("playbook");setRevision(v=>v+1);}
  function launchEducation(drill){if(isManager(view.actor)){setPreselect({title:drill.title,description:drill.objective+"\n"+drill.steps.join("\n")+"\nSuccess: "+drill.checkpoint,skill:drill.skill,taskType:"Roleplay",moduleId:drill.moduleId,segment:drill.track});setTab("assignments");setRevision(v=>v+1);}else{setPractice({skill:drill.skill,education:drill});setTab("practice");setRevision(v=>v+1);}}
  function assignPost(post){const assignees=view.members.filter(m=>m.role==="rep"&&canManage(view.actor,m)&&(!post.teamId||m.teamIds.includes(post.teamId))).map(m=>m.id);setPreselect({title:post.title,description:post.body.slice(0,2000),assignees});setTab("assignments");setRevision(v=>v+1);}
  if(!isDemo&&!token)return <VerifiedSignIn onAuthenticated={authenticate} onDemo={()=>switchDemo()}/>;
  const selector=!isDemo&&token&&<div className="perf-panel"><div className="perf-heading"><label className="perf-inline">Dealership workspace<select value={locationId} disabled={busy} onChange={async e=>{setBusy(true);setError("");generation.current++;try{await loadLocation(token,e.target.value)}catch(err){setError(err.message)}finally{setBusy(false)}}}><option value="" disabled>Select location</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label><button className="btn btn-secondary perf-small" disabled={busy} onClick={switchVerified}>Sign out of workspace</button></div>
    <form className="perf-inline perf-wrap" onSubmit={redeem}><label>Redeem invitation<input value={inviteCode} onChange={e=>setInviteCode(e.target.value)} placeholder="Private invitation code"/></label><button className="btn btn-secondary" disabled={busy||!inviteCode.trim()}>Join Dealership</button></form></div>;
  if(!view)return <div className="perf-stack">{selector}{error&&<p role="alert" className="perf-error">{error}</p>}<p>No assigned dealership yet. Ask your manager for an invitation tied to your verified email. <button className="link-btn" onClick={()=>switchDemo()}>Try the local demo instead</button></p></div>;
  const manager=isManager(view.actor),admin=isAdmin(view.actor);
  const tabs=[["overview",manager?"Dashboard":"My Progress"],["team","Team"],["assignments",manager?"Assignments":"My Tasks"],...(!manager?[["practice","Practice"]]:[]),["board","Message Board"],["playbook","Playbook"],...(admin?[["settings","Settings"]]:[])];
  const role=titleFor(view.actor);
  return <div className="performance-workspace">
    <div className="perf-header"><div><div className="perf-kicker">POCKET CLOSER PERFORMANCE</div><h1>{view.profile.name}</h1><p>{view.actor.name} · {role}</p></div>
      {isDemo?<div className="perf-demo-control"><span className="perf-chip demo">DEMO WORKSPACE</span><label>Explore as<select value={actorId} disabled={busy} onChange={e=>switchDemo(e.target.value)}>{demoActors().map(a=><option key={a.id} value={a.id}>{a.name} — {titleFor(a)}</option>)}</select></label><div className="perf-actions"><button className="btn btn-secondary perf-small" onClick={switchVerified}>Verified sign in</button><button className="btn btn-secondary perf-small" onClick={()=>{if(window.confirm("Reset fictional demo data and changes?")){resetDemo();switchDemo();}}}>Reset demo</button></div></div>:
        <button className="btn btn-secondary perf-small" onClick={async()=>{try{await reload();setNotice("Refreshed.")}catch(e){setError(e.message)}}}>Refresh</button>}
    </div>
    {isDemo&&<p className="perf-demo-note">{DEMO_NOTICE} For privacy, do not enter actual customer or employee information.</p>}
    {selector}
    <nav className="perf-tabs" aria-label="Performance navigation">{tabs.map(([id,label])=><button key={id} type="button" disabled={busy} className={"perf-tab "+(tab===id?"active":"")} aria-current={tab===id?"page":undefined} onClick={()=>navigate(id)}>{label}</button>)}</nav>
    {error&&<div role="alert" className="perf-error">{error}</div>}{notice&&<div role="status" className="perf-success">{notice}</div>}
    <div className="perf-content" key={tab+"-"+revision}>
      {tab==="overview"&&<Overview view={view} onDrill={chooseDrill} onNavigate={navigate}/>}
      {tab==="team"&&<Team view={view} run={run} busy={busy} isDemo={isDemo} acceptDemo={acceptDemo}/>}
      {tab==="assignments"&&<Assignments view={view} run={run} busy={busy} preselect={preselect} onPractice={openTask} onScript={openScript}/>}
      {tab==="practice"&&!manager&&<Practice view={view} run={run} busy={busy} token={token} isDemo={isDemo} assignment={practice?.assignment} skillInitial={practice?.skill} education={practice?.education} onReload={reload}/>}
      {tab==="board"&&<Board view={view} run={run} busy={busy} onAssign={assignPost}/>}
      {tab==="playbook"&&<Playbook view={view} run={run} busy={busy} selectedScript={selectedScript?.scriptId} taskId={selectedScript?.taskId} onEducation={launchEducation}/>}
      {tab==="settings"&&admin&&<Settings view={view} run={run} busy={busy} onTeam={()=>navigate("team")}/>}
    </div>
  </div>;
}
