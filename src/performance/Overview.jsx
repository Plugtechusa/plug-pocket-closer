import React,{useState} from "react";
import {isManager,taskCycleStats} from "./domain";
import {SKILLS} from "./learning";
function Bar({score}){return <div className="perf-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={score??undefined} aria-label="Competency score"><span className={score===null?"":score>=85?"high":score>=70?"mid":"low"} style={{width:(score||0)+"%"}}/></div>}
const formatDate=d=>new Date(d).toLocaleDateString();
export function ProfileDetail({profile,view,onDrill,isManagerView}){
  const person=view.members.find(m=>m.id===profile.userId);
  return <section className="perf-panel">
    <div className="perf-heading"><h3>{person?.name||"Salesperson"} — Skill Profile</h3><span className="perf-chip">{profile.coverage}/8 measured</span></div>
    <p className="perf-score">{profile.composite===null?"—":profile.composite+"%"} <small>{profile.provisional?"Provisional competency":"Competency score"}</small></p>
    <p className="muted">Latest five assessments per skill within 90 days. When both sources exist: 70% roleplay, 30% knowledge. Unmeasured skills are excluded, not treated as zero. Tasks do not affect this score.</p>
    <div className="perf-skills">{profile.skills.map(skill=><div key={skill.id} className="perf-skill">
      <div className="perf-row"><strong>{skill.name}</strong><span>{skill.score===null?"Unassessed":skill.score+"%"}</span></div><Bar score={skill.score}/>
      <small className="muted">Roleplay: {skill.roleplay??"—"} · Knowledge: {skill.knowledge??"—"} · {skill.count} assessment{skill.count===1?"":"s"}</small>
    </div>)}</div>
    <h4>Recommended development priorities</h4>
    {profile.priorities.map(s=><div key={s.id} className="perf-subpanel perf-priority"><div><strong>{s.name} {s.score===null?"· Unassessed":"· "+s.score+"%"}</strong><p>{s.drill}</p></div><button className="btn btn-secondary" onClick={()=>onDrill(s.id,profile.userId)}>{isManagerView?"Assign drill":"Practice"}</button></div>)}
    <h4>Recent evidence</h4>
    {view.assessments.filter(a=>a.userId===profile.userId).slice().sort((a,b)=>b.at.localeCompare(a.at)).slice(0,8).map(a=><details key={a.id} className="perf-evidence"><summary>{SKILLS.find(s=>s.id===a.skill)?.name} · {a.source==="roleplay"?"Roleplay":"Knowledge"} · {a.score}% · {formatDate(a.at)}</summary><p>{a.summary}</p>{a.details?.criteria?.map(c=><div key={c.index}><strong>{c.criterion}</strong><p>{c.feedback}</p>{c.evidence&&<blockquote>{c.evidence}</blockquote>}</div>)}{Array.isArray(a.details)&&a.details.map((d,i)=><div key={i}><strong>{d.correct?"Correct":"Review"}: {d.prompt}</strong><p>{d.rationale}</p></div>)}</details>)}
    {!view.assessments.some(a=>a.userId===profile.userId)&&<p className="muted">No assessed practice yet. Start with a knowledge check.</p>}
  </section>;
}
export default function Overview({view,onDrill,onNavigate}){
  const manager=isManager(view.actor),[selected,setSelected]=useState(view.profiles[0]?.userId||"");
  const profiles=view.profiles,measured=profiles.filter(p=>p.composite!==null);
  const avg=measured.length?Math.round(measured.reduce((n,p)=>n+p.composite,0)/measured.length):null;
  const stats=taskCycleStats(view,new Date().toISOString());
  const support=profiles.filter(p=>p.composite!==null&&p.composite<70).length;
  const detail=profiles.find(p=>p.userId===selected)||profiles[0];
  const metrics=manager?[["Active salespeople",profiles.length],["Measured team competency",avg===null?"—":avg+"%"],["Current tasks completed",stats.rate===null?"—":stats.rate+"%"],["Below 70% competency",support]]:
    [["Competency",detail?.composite==null?"—":detail.composite+"%"],["Measured skills",(detail?.coverage||0)+"/8"],["Current tasks completed",stats.rate===null?"—":stats.rate+"%"],["Overdue tasks",stats.overdue]];
  return <div className="perf-stack">
    <div className="perf-heading"><div><h2>{manager?"Team Performance":"My Development"}</h2><p className="muted">{manager?"Review coaching evidence, assign development and follow through.":"Keep improving after Academy graduation."}</p></div><button className="btn btn-primary" onClick={()=>onNavigate(manager?"assignments":"practice")}>{manager?"Manage assignments":"Start practice"}</button></div>
    {!manager&&<section className="perf-panel"><div className="perf-heading"><div><h3>Your daily sales coach</h3><p className="muted">Start your morning game plan, focus on one skill, check in and review your day.</p></div><button className="btn btn-primary" onClick={()=>onNavigate("today")}>Open today’s game plan</button></div></section>}
    <section className="perf-panel"><div className="perf-heading"><div><h3>{manager?"Prospecting activity":"Today’s prospecting plan"}</h3><p className="muted">{manager?"Review self-reported activity and set targets for your team.":"Log outreach, create digital marketing content and get a personalized next step."}</p></div><button className="btn btn-primary" onClick={()=>onNavigate("prospecting")}>Open Prospecting Center</button></div></section>
    <div className="perf-metrics">{metrics.map(([label,value])=><div key={label} className="perf-metric"><span>{label}</span><strong>{value}</strong></div>)}</div>
    {manager&&<section className="perf-panel"><h3>Team readiness</h3><p className="muted">{measured.length} of {profiles.length} salespeople have measured evidence. Scores represent training competencies, not sales results or employment evaluations.</p>
      {profiles.length===0?<p>No assigned salespeople. Invite staff and assign them to a team.</p>:<div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Salesperson</th><th>Competency</th><th>Coverage</th><th>Priority</th><th>Action</th></tr></thead><tbody>{profiles.map(p=><tr key={p.userId}><td>{view.members.find(m=>m.id===p.userId)?.name}</td><td>{p.composite===null?"—":p.composite+"%"}</td><td>{p.coverage}/8{p.provisional?" · provisional":""}</td><td>{p.priorities[0]?.name}</td><td><button className="btn btn-secondary perf-small" onClick={()=>setSelected(p.userId)}>View profile</button></td></tr>)}</tbody></table></div>}
    </section>}
    {detail&&<ProfileDetail profile={detail} view={view} isManagerView={manager} onDrill={onDrill}/>}
    <section className="perf-panel"><h3>Ongoing development cadence</h3><div className="perf-grid4">{[["Daily","Quick roleplay / objection drill"],["Weekly","Targeted skills & knowledge"],["Monthly","Manager review and skills check"],["Quarterly","Refresh development plan"]].map(([h,d])=><div className="perf-subpanel" key={h}><strong>{h}</strong><p>{d}</p></div>)}</div><p className="muted">Recommended cadence. Managers create recurring assignments and choose applicable team members.</p></section>
  </div>;
}
