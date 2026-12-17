import React,{useState} from "react";
import {SKILLS} from "./learning";
import PerformanceCoach from "./PerformanceCoach";
export default function Practice({view,run,busy,token,isDemo,assignment,skillInitial,education,onReload}){
  const [mode,setMode]=useState(assignment?.type==="Roleplay"||education?"roleplay":"knowledge");
  const [skill,setSkill]=useState(assignment?.skill||skillInitial||"discovery");
  const [challenge,setChallenge]=useState(null),[answers,setAnswers]=useState([]),[report,setReport]=useState(null);
  async function start(){const result=await run({type:"assessment.start",skill,taskId:assignment?.type==="Knowledge check"?assignment.id:null});if(result){setChallenge(result.result.challenge);setAnswers([]);setReport(null);}}
  async function finish(e){e.preventDefault();const out=await run({type:"assessment.submit",challengeId:challenge.id,answers});if(out){setReport(out.result.assessment);setChallenge(null);}}
  return <div className="perf-stack"><div className="perf-heading"><div><h2>Practice Center</h2><p className="muted">Rehearse evidence-based selling techniques and work on recommended development priorities.</p></div></div>
    {!assignment&&<div className="perf-tabs"><button className={"perf-tab "+(mode==="knowledge"?"active":"")} aria-pressed={mode==="knowledge"} onClick={()=>setMode("knowledge")}>Knowledge assessment</button><button className={"perf-tab "+(mode==="roleplay"?"active":"")} aria-pressed={mode==="roleplay"} onClick={()=>setMode("roleplay")}>Customer roleplay</button></div>}
    {mode==="roleplay"?<PerformanceCoach view={view} token={token} isDemo={isDemo} assignment={assignment} education={education} onChange={onReload}/>:<section className="perf-panel">
      <h3>Knowledge Assessment</h3>{assignment&&<p className="perf-chip">Assigned: {assignment.title}</p>}
      {!challenge&&!report&&<><label className="perf-label">Competency<select value={skill} disabled={!!assignment} onChange={e=>setSkill(e.target.value)}>{SKILLS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><p className="muted">{SKILLS.find(s=>s.id===skill)?.drill} Three questions, scored from the answer key. Completion does not certify real-world sales skill.</p><button className="btn btn-primary" disabled={busy} onClick={start}>Start Assessment</button>{view.challenges?.filter(c=>c.skill===skill&&c.taskId===(assignment?.id||null)).map(c=><button key={c.id} className="btn btn-secondary" onClick={()=>{setChallenge(c);setAnswers([]);}}>Resume open assessment</button>)}</>}
      {challenge&&<form onSubmit={finish} className="perf-form">{challenge.questions.map((q,i)=><fieldset key={q.id} className="perf-subpanel"><legend><strong>{i+1}. {q.prompt}</strong></legend>{q.options.map((o,j)=><label key={j} className="perf-answer"><input type="radio" name={q.id} checked={answers[i]===j} onChange={()=>setAnswers(prev=>{const a=[...prev];a[i]=j;return a;})}/>{o}</label>)}</fieldset>)}<button className="btn btn-primary" disabled={busy||!challenge.questions.every((_,i)=>Number.isInteger(answers[i]))}>Submit for Scoring</button></form>}
      {report&&<div className="perf-subpanel"><h3>Knowledge score: {report.score}%</h3>{report.details.map((d,i)=><div key={i} className="perf-evidence"><strong>{d.correct?"Correct ✓":"Needs review"} — {d.prompt}</strong><p>Your response: {d.selected}</p><p>Best response: {d.correctAnswer}</p><p className="muted">{d.rationale}</p></div>)}<button className="btn btn-secondary" onClick={()=>setReport(null)}>New assessment</button></div>}
    </section>}
  </div>;
}
