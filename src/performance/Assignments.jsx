import React,{useState} from "react";
import {isManager,isAdmin,canManage,TASK_TYPES,taskStatus,taskCycleStats} from "./domain";
import {OBJECTION_SKILLS,OBJECTION_TRACKS,availableFocus} from "../data/adaptiveObjections";
import {SKILLS} from "./learning";
import {ScenarioSelect,firstScenario} from "./PerformanceCoach";
const today=()=>new Date().toISOString().slice(0,10);
const newForm=(skill="discovery",id=null)=>({title:"",description:"",taskType:"Knowledge check",skill,assignees:id?[id]:[],dueDate:today(),repeat:"weekly",moduleId:firstScenario(skill),scriptId:"",segment:"universal",make:"",objectionFocus:"auto"});
const labels={once:"One time",daily:"Daily",weekly:"Every 7 days",monthly:"Every 30 days",quarterly:"Every 90 days"};
export default function Assignments({view,run,busy,preselect,onPractice,onScript}){
  const manager=isManager(view.actor);
  const [planPeople,setPlanPeople]=useState([]),[planDate,setPlanDate]=useState(today());
  const [form,setForm]=useState(()=>({...newForm(preselect?.skill,preselect?.userId),...(preselect?.title?{title:preselect.title,description:preselect.description||"",assignees:preselect.assignees||[],taskType:preselect.taskType||"Knowledge check",moduleId:preselect.moduleId||firstScenario(preselect.skill),segment:preselect.segment||"universal",objectionFocus:preselect.objectionFocus||"auto"}: {})})),[filter,setFilter]=useState("open"),[showForm,setShowForm]=useState(!!preselect);
  const targets=view.members.filter(m=>m.role==="rep"&&canManage(view.actor,m));
  const stats=taskCycleStats(view,new Date().toISOString());
  async function submit(e){e.preventDefault();if(await run({type:"task.create",...form})){setForm(newForm());setShowForm(false);}}
  function start(t){if(t.type==="Script review")onScript(t.scriptId,t.id);else onPractice(t);}
  return <div className="perf-stack">
    <div className="perf-heading"><div><h2>{manager?"Development Assignments":"My Assignments"}</h2><p className="muted">Tasks stay separate from measured sales competency. Recurring assignments have distinct due-date cycles.</p></div>{manager&&<button className="btn btn-primary" onClick={()=>setShowForm(!showForm)}>{showForm?"Close form":"Assign development"}</button>}</div>
    <div className="perf-metrics"><div className="perf-metric"><span>Current assignments</span><strong>{stats.total}</strong></div><div className="perf-metric"><span>Completed</span><strong>{stats.complete}</strong></div><div className="perf-metric"><span>Overdue</span><strong>{stats.overdue}</strong></div></div>
    {manager&&<section className="perf-panel"><h3>Personalized 30-day development plan</h3><p className="muted">Generate three assignments for each selected salesperson using their lowest or unmeasured competencies: baseline knowledge, targeted roleplay, and manager review. One generated plan per person per calendar month; assignments do not automatically renew.</p>
      <form className="perf-form" onSubmit={async e=>{e.preventDefault();const result=await run({type:"plan.generate",assignees:planPeople,startDate:planDate});if(result)setPlanPeople([]);}}>
      <label>Plan start (UTC)<input type="date" min={today()} required value={planDate} onChange={e=>setPlanDate(e.target.value)}/></label>
      <div className="perf-row"><strong>Selected salespeople</strong><button type="button" className="btn btn-secondary perf-small" onClick={()=>setPlanPeople(targets.map(m=>m.id))}>Select all</button></div>
      <div className="perf-check-grid">{targets.map(m=><label key={m.id}><input type="checkbox" checked={planPeople.includes(m.id)} onChange={e=>setPlanPeople(e.target.checked?[...planPeople,m.id]:planPeople.filter(id=>id!==m.id))}/>{m.name}</label>)}</div><button disabled={busy||!planPeople.length} className="btn btn-primary">Generate development plan</button>
      </form>
    </section>}
    {manager&&showForm&&<section className="perf-panel"><h3>New development assignment</h3><form className="perf-form" onSubmit={submit}>
      <div className="perf-form-grid">
        <label>Title<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Weekly discovery challenge"/></label>
        <label>Activity<select value={form.taskType} onChange={e=>setForm({...form,taskType:e.target.value,...(e.target.value==="Objection drill"?{skill:"objections",segment:"universal",make:"",objectionFocus:"auto"}:{})})}>{TASK_TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
        <label>Competency<select value={form.skill} disabled={form.taskType==="Objection drill"} onChange={e=>setForm({...form,skill:e.target.value,moduleId:firstScenario(e.target.value)})}>{SKILLS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        {form.taskType==="Roleplay"&&<label>Curriculum scenario<ScenarioSelect skill={form.skill} value={form.moduleId} onChange={moduleId=>setForm({...form,moduleId})}/></label>}{form.taskType==="Roleplay"&&<label>Training context<select value={form.segment} onChange={e=>setForm({...form,segment:e.target.value,make:""})}><option value="universal">Universal</option>{view.profile.segments.includes("new")&&<option value="new">New vehicles</option>}{view.profile.segments.includes("used")&&<option value="used">Pre-owned</option>}{view.profile.segments.includes("new")&&view.profile.makes.length>0&&<option value="manufacturer">Manufacturer-specific</option>}</select></label>}{form.taskType==="Roleplay"&&form.segment==="manufacturer"&&<label>Make<select value={form.make} required onChange={e=>setForm({...form,make:e.target.value})}><option value="">Choose make</option>{view.profile.makes.map(m=><option key={m}>{m}</option>)}</select></label>}
        {form.taskType==="Objection drill"&&<><label>Training context<select value={form.segment} onChange={e=>setForm({...form,segment:e.target.value,make:"",objectionFocus:"auto"})}>{Object.keys(OBJECTION_TRACKS).filter(k=>k==="universal"||(k==="manufacturer"?view.profile.segments.includes("new")&&view.profile.makes.length:!["new","used"].includes(k)||view.profile.segments.includes(k))).map(k=><option key={k} value={k}>{OBJECTION_TRACKS[k]}</option>)}</select></label>{form.segment==="manufacturer"&&<label>Make<select required value={form.make} onChange={e=>setForm({...form,make:e.target.value})}><option value="">Choose configured make</option>{view.profile.makes.map(m=><option key={m}>{m}</option>)}</select></label>}<label>Skill focus<select value={form.objectionFocus} onChange={e=>setForm({...form,objectionFocus:e.target.value})}><option value="auto">Personalized</option>{availableFocus("adaptive",form.segment).map(k=><option key={k} value={k}>{OBJECTION_SKILLS[k]}</option>)}</select></label></>}
        {form.taskType==="Script review"&&<label>Approved script<select required value={form.scriptId} onChange={e=>setForm({...form,scriptId:e.target.value})}><option value="">Select script</option>{view.scripts.filter(s=>s.status==="approved").map(s=><option key={s.id} value={s.id}>{s.title} (v{s.version})</option>)}</select></label>}
        <label>First due date (UTC)<input type="date" required min={today()} value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
        <label>Repeat<select value={form.repeat} onChange={e=>setForm({...form,repeat:e.target.value})}>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      <label>Instructions<textarea rows="3" maxLength="2000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What does good performance look like?"/></label>
      <div className="perf-row"><strong>Assign to salespeople</strong><button type="button" className="btn btn-secondary perf-small" onClick={()=>setForm({...form,assignees:targets.map(m=>m.id)})}>Select all</button></div>
      <div className="perf-check-grid">{targets.map(m=><label key={m.id}><input type="checkbox" checked={form.assignees.includes(m.id)} onChange={e=>setForm({...form,assignees:e.target.checked?[...form.assignees,m.id]:form.assignees.filter(id=>id!==m.id)})}/>{m.name}</label>)}</div>
      <button className="btn btn-primary" disabled={busy||form.assignees.length===0}>Create Assignment</button>
    </form></section>}
    <div className="perf-actions"><label className="perf-inline">Filter<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="open">Active assignments</option><option value="completed">Completed</option><option value="overdue">Overdue</option><option value="archived">Archived</option></select></label></div>
    {view.tasks.filter(t=>filter==="archived"?t.archived:!t.archived).filter(t=>{
      if(filter==="archived"||filter==="open")return true;
      return t.assignees.some(id=>{const s=taskStatus(view,t,id,today());return filter==="completed"?s.complete:s.overdue;});
    }).map(t=>{
      const rows=t.assignees.map(id=>({id,...taskStatus(view,t,id,today())})),done=rows.filter(r=>r.complete).length;
      return <section key={t.id} className="perf-panel"><div className="perf-heading"><div><h3>{t.title}</h3><p className="muted">{t.type} · {labels[t.repeat]} · {SKILLS.find(s=>s.id===t.skill)?.name}</p></div><span className="perf-chip">{done}/{rows.length} complete</span></div><p>{t.description}</p>
      {manager?<><div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Salesperson</th><th>Due date</th><th>Status</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{view.members.find(m=>m.id===r.id)?.name||"Team member"}</td><td>{r.due}</td><td><span className={"perf-status "+(r.complete?"ok":r.overdue?"late":"")}>{r.complete?"Complete":r.overdue?"Overdue":"Assigned"}</span>{r.completion?.note&&<p className="muted">{r.completion.note}</p>}</td></tr>)}</tbody></table></div>
      {!t.archived&&(isAdmin(view.actor)||t.createdBy===view.actor.id)&&<button className="btn btn-secondary perf-small" disabled={busy} onClick={()=>{if(window.confirm("Archive this assignment? History remains."))run({type:"task.archive",taskId:t.id});}}>Archive assignment</button>}</>:
      <><p className="muted">Due {rows[0]?.due} · {rows[0]?.complete?"Complete":rows[0]?.overdue?"Overdue":"Assigned"}</p>{!rows[0]?.complete&&!t.archived&&(t.type==="Roleplay"||t.type==="Knowledge check"||t.type==="Script review"||t.type==="Objection drill"?<button className="btn btn-primary" onClick={()=>start(t)}>Open assignment</button>:<button className="btn btn-primary" disabled={busy} onClick={()=>run({type:"task.complete",taskId:t.id,note:"Training activity self-confirmed."})}>Mark complete</button>)}</>}
      </section>;
    })}
    {!view.tasks.length&&<p className="perf-empty">No assignments yet. {manager?"Assign an activity to your team.":"Your manager will assign your next activity."}</p>}
  </div>;
}
