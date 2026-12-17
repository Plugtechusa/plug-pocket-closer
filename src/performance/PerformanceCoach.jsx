import React,{useRef,useState} from "react";
import {BEGINNER_MODULES} from "../data/beginnerModules";
import {ADVANCED_MODULES} from "../data/advancedModules";
import {MODULE_SKILL,SKILLS} from "./learning";
import {coachRequest} from "./api";
const scenarios=[...BEGINNER_MODULES,...ADVANCED_MODULES].filter(m=>m.hasRoleplay);
export const ScenarioSelect=({skill,value,onChange,disabled=false})=><select aria-label="Curriculum scenario" value={value} onChange={e=>onChange(Number(e.target.value))} disabled={disabled}>{scenarios.filter(m=>!skill||MODULE_SKILL[m.id]===skill).map(m=><option key={m.id} value={m.id}>{m.roleplayScenario.title}</option>)}</select>;
export function firstScenario(skill){return scenarios.find(m=>!skill||MODULE_SKILL[m.id]===skill)?.id||1;}
export default function PerformanceCoach({view,token,isDemo,assignment,education,onChange}){
  const [moduleId,setModuleId]=useState(assignment?.moduleId||education?.moduleId||firstScenario());
  const [segment,setSegment]=useState(assignment?.segment||education?.track||"universal"),[make,setMake]=useState(assignment?.make||"");
  const [difficulty,setDifficulty]=useState("standard"),[session,setSession]=useState(null),[message,setMessage]=useState("");
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[retry,setRetry]=useState(null),[revealed,setRevealed]=useState(false);
  const inFlight=useRef(false);
  const scenario=scenarios.find(m=>m.id===moduleId);
  async function send(action,fields={},pending=null){
    if(inFlight.current)return;inFlight.current=true;setBusy(true);setError("");
    const body=pending||{action,requestId:crypto.randomUUID(),...fields};
    try{
      const next=await coachRequest(token,view.locationId,body);
      setSession(next);setRetry(null);if(action==="turn")setMessage("");if(next.report)await onChange();
    }catch(e){setError(e.message||"Roleplay unavailable.");setRetry(!e.status||e.status===500||(e.status===409&&e.message.startsWith("Request in progress"))?body:null);}
    finally{setBusy(false);inFlight.current=false;}
  }
  function reset(){if(session&&!session.report&&!window.confirm("End this practice without a score?"))return;setSession(null);setMessage("");setRetry(null);setError("");setRevealed(false);}
  return <div className="perf-panel">
    <div className="perf-heading"><div><h3>Customer Roleplay</h3><p className="muted">{isDemo?"Offline rehearsal — no AI scoring or API charges.":"Interactive AI conversation with curriculum-based scoring. Use only fictional customer information."}</p></div></div>
    {assignment&&<p className="perf-chip">Assigned: {assignment.title}</p>}
    {!session&&<div className="perf-form-grid">
      <label>Scenario<ScenarioSelect value={moduleId} onChange={id=>{setModuleId(id);setRevealed(false);setMessage("");}} disabled={busy||!!assignment||!!retry}/></label>
      <label>Training context<select value={segment} disabled={busy||!!retry||!!assignment} onChange={e=>{setSegment(e.target.value);setMake("");}}><option value="universal">Universal automotive</option>{view.profile.segments.includes("new")&&<option value="new">New car</option>}{view.profile.segments.includes("used")&&<option value="used">Pre-owned</option>}{view.profile.makes.length>0&&view.profile.segments.includes("new")&&<option value="manufacturer">Manufacturer-specific</option>}</select></label>
      {segment==="manufacturer"&&<label>Make<select value={make} disabled={busy||!!retry||!!assignment} onChange={e=>setMake(e.target.value)}><option value="">Choose make</option>{view.profile.makes.map(m=><option key={m}>{m}</option>)}</select></label>}
      <label>Difficulty<select value={difficulty} disabled={busy||!!retry} onChange={e=>setDifficulty(e.target.value)}><option value="standard">Standard</option><option value="challenge">Challenge</option></select></label>
    </div>}
    {!session&&scenario&&<div className="perf-subpanel"><h4>{scenario.roleplayScenario.title}</h4><p>{scenario.roleplayScenario.setup}</p><p className="muted">Competency: {SKILLS.find(s=>s.id===MODULE_SKILL[moduleId])?.name}</p></div>}
    {isDemo&&<><label className="perf-label">Your response<textarea rows="4" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Rehearse your response here. Do not enter real customer information."/></label><button className="btn btn-primary" disabled={!message.trim()} onClick={()=>setRevealed(true)}>Review Curriculum Criteria</button>
      {revealed&&<div className="perf-subpanel"><h4>Rehearsal checklist</h4><ul>{scenario.roleplayScenario.successCriteria.map(c=><li key={c}>{c}</li>)}</ul><p className="muted">This is unscored demo self-practice. A verified live AI session is required to complete a scored roleplay assignment.</p></div>}</>}
    {!isDemo&&!session&&<button className="btn btn-primary" disabled={busy||!!retry||(segment==="manufacturer"&&!make)} onClick={()=>send("start",{moduleId,difficulty,segment,make,taskId:assignment?.id||null})}>Start Customer Conversation</button>}
    {!isDemo&&session&&<>
      <div className="perf-transcript" role="log" aria-label="Customer roleplay" aria-live="polite">{session.messages.map((m,i)=><div key={i} className={"perf-bubble "+(m.role==="salesperson"?"rep":"customer")}><strong>{m.role==="salesperson"?"You":"Customer"}</strong><p>{m.text}</p></div>)}</div>
      <p className="muted">{session.remainingTurns} remaining responses · {session.outcome.replaceAll("_"," ")}</p>
      {!session.report&&session.outcome==="ongoing"&&<form onSubmit={e=>{e.preventDefault();send("turn",{sessionId:session.sessionId,message});}}>
        <label className="perf-label">Respond as the salesperson<textarea rows="3" maxLength="800" value={message} onChange={e=>setMessage(e.target.value)} disabled={busy||!!retry}/></label>
        <button className="btn btn-primary" disabled={busy||!!retry||!message.trim()||new TextEncoder().encode(message).length>800}>Send response</button>
      </form>}
      {!session.report&&<button className="btn btn-secondary" disabled={busy||!!retry||!session.canGrade} onClick={()=>send("grade",{sessionId:session.sessionId})}>Finish &amp; Get Coaching</button>}
      {session.report&&<section className="perf-subpanel"><h3>AI assessment: {session.report.score}/100</h3><p>{session.report.summary}</p>{session.report.criteria.map(c=><div key={c.index} className="perf-evidence"><strong>{c.criterion} — {["Not demonstrated","Partial","Demonstrated"][c.score]}</strong>{c.evidence&&<blockquote>{c.evidence}</blockquote>}<p>{c.feedback}</p></div>)}<h4>Try saying this</h4><p>{session.report.nextLine}</p><h4>Next development drill</h4><p>{session.report.practiceFocus}</p><p className="muted">AI feedback is coaching guidance, not a certification or employment decision.</p></section>}
    </>}
    {busy&&<p role="status">Working on your conversation…</p>}{error&&<p role="alert" className="perf-error">{error}</p>}
    {retry&&<button className="btn btn-secondary" disabled={busy} onClick={()=>send(retry.action,{},retry)}>Retry same request</button>}
    {(retry||session)&&<button className="btn btn-secondary" disabled={busy} onClick={reset}>New practice</button>}
  </div>;
}
