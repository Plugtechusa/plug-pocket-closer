import React,{useState} from "react";
import {isManager,canManage} from "./domain";
import {ACTIVITY_FIELDS,DEFAULT_TARGETS,PROSPECTING_LESSONS,emptyCounts,localDay,dateOffset,prospectingSummary,dailyProgress,coachingFocus} from "./prospecting";
import ScriptBuilder from "../components/ScriptBuilder";
import {COMMITMENTS,labelFor,skillName} from "./dailyCoach";

export function ProspectingLessons({onLesson,maxModule=18}){
 return <section className="perf-panel"><h3>Prospecting & digital marketing training</h3><p className="muted">Learn the approach, then take action. Use approved outreach lists and dealership-approved content.</p>
 <div className="perf-grid">{PROSPECTING_LESSONS.map(item=><details className="perf-subpanel perf-evidence" key={item.id}><summary>{item.title}</summary><p>{item.learn}</p><p><strong>Put it into practice:</strong> {item.do}</p><p className="muted">{item.skills}</p>{onLesson&&item.moduleId<=maxModule&&<button type="button" className="btn btn-secondary perf-small" onClick={()=>onLesson(item.moduleId)}>Open related lesson</button>}</details>)}</div></section>;
}
const targetFields=ACTIVITY_FIELDS.filter(([k])=>Object.hasOwn(DEFAULT_TARGETS,k));
const displayCount=c=>c===undefined?"—":c;
function NumericFields({fields,values,onChange,disabled,max=1000,labelPrefix=""}){
 return <div className="prospect-fields">{fields.map(([k,label])=><label key={k}>{labelPrefix}{label}<input type="number" inputMode="numeric" min="0" max={max} step="1" required value={values[k]} disabled={disabled} onChange={e=>onChange({...values,[k]:e.target.value===""?"":Number(e.target.value)})}/></label>)}</div>;
}
function TargetEditor({userId,targets,run,busy,locked}){
 const [values,setValues]=useState(targets);
 return <form className="perf-form" onSubmit={e=>{e.preventDefault();run({type:"prospecting.targets",userId,targets:values})}}>
  <NumericFields fields={targetFields} values={values} onChange={setValues} disabled={busy||locked}/>
  {locked?<p className="muted">These targets are assigned by your manager.</p>:<><p className="muted">Set a target to zero to disable it. Adjust for role, experience, working days and available opportunities.</p><button className="btn btn-secondary" disabled={busy}>Save daily targets</button></>}
 </form>;
}
function GoalEditor({month,goal,run,busy,actual,days}){
 const [sales,setSales]=useState(goal?.sales??""),[income,setIncome]=useState(goal?.income??"");
 return <section className="perf-panel"><h3>My monthly goals</h3><p className="muted">Private to your account. Set your own targets; actual income is not collected or inferred.</p><div className="perf-metrics"><div className="perf-metric"><span>Vehicles reported this month</span><strong>{days?actual:"—"}</strong></div><div className="perf-metric"><span>Saved sales goal</span><strong>{goal?.sales??"—"}</strong></div></div><form className="perf-form" onSubmit={e=>{e.preventDefault();run({type:"prospecting.goals",month,sales,income})}}>
 <div className="perf-form-grid"><label>Monthly vehicles<input type="number" inputMode="numeric" min="0" max="1000" step="1" placeholder="e.g. 12" required value={sales} onChange={e=>setSales(e.target.value===""?"":Number(e.target.value))}/></label><label>Monthly income goal ($)<input type="number" inputMode="numeric" min="0" max="1000000" step="1" placeholder="e.g. 6000" required value={income} onChange={e=>setIncome(e.target.value===""?"":Number(e.target.value))}/></label></div><button className="btn btn-secondary" disabled={busy}>Save private goals</button></form></section>;
}
function RepCheckIn({view,run,busy,onDrill}){
 const today=localDay(),uid=view.actor.id,{reports,targets,goals}=view.prospecting||{reports:[],targets:[],goals:[]};
 const [day,setDay]=useState(today);
 const report=reports.find(r=>r.userId===uid&&r.day===day);
 const [counts,setCounts]=useState(()=>report?.counts||emptyCounts());
 const targetRecord=targets.find(t=>t.userId===uid),target=targetRecord?.targets||DEFAULT_TARGETS;
 const progress=dailyProgress(report?.counts||emptyCounts(),target);
 const month=today.slice(0,7),monthSummary=prospectingSummary(reports,uid,month+"-01",today);
 const week=prospectingSummary(reports,uid,dateOffset(today,-6),today);
 const focus=coachingFocus(report,target);
 const selectedDay=(value)=>{setDay(value);setCounts(reports.find(r=>r.userId===uid&&r.day===value)?.counts||emptyCounts());};
 const submit=async e=>{e.preventDefault();await run({type:"prospecting.report",day,counts});};
 return <div className="perf-stack">
  <section className="perf-panel"><div className="perf-heading"><div><h3>Daily activity check-in</h3><p className="muted">Self-reported totals, not verified sales. Use zero for activities not performed.</p></div><label className="perf-label">Activity date<input type="date" min={dateOffset(today,-179)} max={today} required value={day} disabled={busy} onChange={e=>e.target.value&&selectedDay(e.target.value)}/></label></div>
  <div className="perf-metrics"><div className="perf-metric"><span>{report?"Saved daily target progress":"Not checked in"}</span><strong>{report&&progress.percent!==null?progress.percent+"%":"—"}</strong></div><div className="perf-metric"><span>Targets reached</span><strong>{report?progress.completed+" / "+progress.total:"—"}</strong></div><div className="perf-metric"><span>Vehicles reported (7 days)</span><strong>{week.days?week.totals.sold:"—"}</strong></div></div>
  {report&&<div className="perf-bar" role="progressbar" aria-label="Saved daily target progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent??undefined}><span style={{width:(progress.percent??0)+"%"}}/></div>}
  <form className="perf-form" onSubmit={submit}>
   <h4>Prospecting & outreach</h4><NumericFields fields={ACTIVITY_FIELDS.slice(0,9)} values={counts} onChange={setCounts} disabled={busy}/>
   <h4>Appointments & showroom activity</h4><NumericFields fields={ACTIVITY_FIELDS.slice(9)} values={counts} onChange={setCounts} disabled={busy}/>
   <button className="btn btn-primary" disabled={busy}>{report?"Update report":"Save daily check-in"}</button>
  </form><small className="muted">No customer names, numbers, addresses or contact records are collected. Categories may overlap; do not add them together as unique leads.</small></section>
  <section className="perf-panel"><h3>Your next coaching step</h3><p className="muted">Based on saved self-reported activity and daily targets; a coaching prompt, not an assessment score.</p><div className="perf-subpanel"><strong>{focus.title}</strong><p>{focus.question}</p><p>{focus.action}</p>{report&&<button className="btn btn-secondary" onClick={()=>onDrill(focus.skill)}>Practice this skill</button>}</div></section>
  <section className="perf-panel"><h3>Daily targets</h3><div className="prospect-target-list">{targetFields.map(([k,label])=><div key={k} className="perf-subpanel perf-row"><span>{label}</span><strong>{report?displayCount(report.counts[k]):"—"} / {target[k]||"Off"}</strong></div>)}</div><details><summary>Adjust daily targets</summary><TargetEditor key={uid+JSON.stringify(target)} userId={uid} targets={target} run={run} busy={busy} locked={targetRecord?.assignedBy&&targetRecord.assignedBy!==uid}/></details></section>
  <GoalEditor key={month+JSON.stringify(goals.find(g=>g.month===month))} month={month} goal={goals.find(g=>g.month===month)} actual={monthSummary.totals.sold} days={monthSummary.days} run={run} busy={busy}/>
  <section className="perf-panel"><h3>Recent check-ins</h3><p className="muted">{week.days} of 7 calendar days reported. Days without a check-in are not counted as zero activity.</p><div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Date</th><th>Calls out</th><th>Follow-ups</th><th>Social posts</th><th>Appts set</th><th>Sold</th><th></th></tr></thead><tbody>{reports.filter(r=>r.userId===uid).slice().sort((a,b)=>b.day.localeCompare(a.day)).slice(0,14).map(r=><tr key={r.day}><td>{r.day}</td><td>{r.counts.outboundCalls}</td><td>{r.counts.followups}</td><td>{r.counts.posts}</td><td>{r.counts.appointmentsSet}</td><td>{r.counts.sold}</td><td><button className="btn btn-secondary perf-small" disabled={busy} onClick={()=>selectedDay(r.day)}>Edit</button></td></tr>)}</tbody></table></div></section>
 </div>;
}
function ManagerCheckIn({view,run,busy,onDrill}){
 const today=localDay(),{reports,targets}=view.prospecting||{reports:[],targets:[]};
 const people=view.members.filter(m=>m.role==="rep"&&canManage(view.actor,m));
 const [selected,setSelected]=useState(people[0]?.id||""),[day,setDay]=useState(today);
 const rep=people.find(m=>m.id===selected)||people[0];
 const report=reports.find(r=>r.userId===rep?.id&&r.day===day);
 const target=targets.find(t=>t.userId===rep?.id)?.targets||DEFAULT_TARGETS;
 const focus=coachingFocus(report,target);
 return <div className="perf-stack"><section className="perf-panel"><div className="perf-heading"><div><h3>Team activity</h3><p className="muted">Self-reported activity only. Missing reports are not zero. No customer records or individual income goals are visible.</p></div><label className="perf-label">Report date<input type="date" min={dateOffset(today,-179)} max={today} value={day} onChange={e=>e.target.value&&setDay(e.target.value)}/></label></div>
 <div className="perf-metrics"><div className="perf-metric"><span>Salespeople checked in</span><strong>{people.filter(p=>reports.some(r=>r.userId===p.id&&r.day===day)).length} / {people.length}</strong></div></div>
 <div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Salesperson</th><th>Check-in</th><th>Calls out</th><th>Follow-ups</th><th>Posts</th><th>Videos</th><th>Appts set</th><th>Sold</th><th>Action</th></tr></thead><tbody>{people.map(p=>{const r=reports.find(r=>r.userId===p.id&&r.day===day);return <tr key={p.id}><td>{p.name}</td><td>{r?"Reported":"Not reported"}</td>{["outboundCalls","followups","posts","videos","appointmentsSet","sold"].map(k=><td key={k}>{displayCount(r?.counts[k])}</td>)}<td><button className="btn btn-secondary perf-small" onClick={()=>setSelected(p.id)}>Review</button></td></tr>})}</tbody></table></div>
 {!people.length&&<p className="muted">No salespeople in your assigned teams.</p>}</section>
 <section className="perf-panel"><h3>Shared coaching commitments</h3><p className="muted">Only commitments employees explicitly share. Their private conversations, income goals and barriers are not visible.</p>{(view.dailyCoach?.shared||[]).filter(d=>d.day===day).length?<div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Salesperson</th><th>Commitment</th><th>Practice</th><th>Focus</th></tr></thead><tbody>{view.dailyCoach.shared.filter(d=>d.day===day).map(d=><tr key={d.userId}><td>{people.find(p=>p.id===d.userId)?.name}</td><td>{labelFor(COMMITMENTS,d.commitment)}</td><td>{d.trainingComplete?"Recorded":"Not recorded"}</td><td>{skillName(d.skill)}</td></tr>)}</tbody></table></div>:<p className="muted">No commitments shared for this date.</p>}</section>
 {rep&&<section className="perf-panel"><h3>{rep.name} — development plan</h3><p className="muted">{day}: {report?"Self-reported":"No check-in yet"}</p>{report&&<div className="prospect-target-list">{ACTIVITY_FIELDS.map(([k,label])=><div className="perf-subpanel perf-row" key={k}><span>{label}</span><strong>{report.counts[k]}</strong></div>)}</div>}
 <div className="perf-subpanel"><strong>{focus.title}</strong><p>{focus.question}</p><p>{focus.action}</p><button className="btn btn-secondary" onClick={()=>onDrill(focus.skill,rep.id)}>Assign relevant practice</button></div>
 <h4>Assign daily targets</h4><TargetEditor key={rep.id+JSON.stringify(target)} userId={rep.id} targets={target} run={run} busy={busy}/></section>}</div>;
}
export default function ProspectingCenter({view,run,busy,onDrill,token,isDemo}){
 const [tab,setTab]=useState("activity");
 return <div className="perf-stack"><div className="perf-heading"><div><h2>Prospecting Center</h2><p className="muted">Create opportunities. Build your brand. Follow through.</p></div></div><nav className="perf-tabs" aria-label="Prospecting navigation">{[["activity",isManager(view.actor)?"Team activity":"My daily plan"],["marketing","Marketing studio"],["learn","Training"]].map(([k,n])=><button type="button" key={k} className={"perf-tab "+(tab===k?"active":"")} aria-current={tab===k?"page":undefined} disabled={busy} onClick={()=>setTab(k)}>{n}</button>)}</nav>
 {tab==="activity"&&(isManager(view.actor)?<ManagerCheckIn view={view} run={run} busy={busy} onDrill={onDrill}/>:<RepCheckIn view={view} run={run} busy={busy} onDrill={onDrill}/>)}
 {tab==="marketing"&&<ScriptBuilder token={token} locationId={view.locationId} isDemo={isDemo} demoKey={view.actor.id} marketing/>}
 {tab==="learn"&&<ProspectingLessons/>}</div>;
}
