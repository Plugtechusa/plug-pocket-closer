import React,{useState} from "react";
import {titleFor} from "./domain";
export default function Settings({view,run,busy,onTeam}){
  const [p,setP]=useState(()=>({...view.profile,makesText:view.profile.makes.join(", ")}));
  const [adminTitle,setAdminTitle]=useState(titleFor(view.actor)),[setupTeams,setSetupTeams]=useState(view.teams.length===0),[enableBDC,setEnableBDC]=useState(view.teams.some(t=>t.department==="bdc"));
  const field=(name,value)=>setP(prev=>({...prev,[name]:value}));
  return <section className="perf-panel"><h2>Dealership Settings</h2><p className="muted">Configure the dealership context used for ongoing development. Never include confidential inventory records or customer information.</p>
    <form className="perf-form" onSubmit={e=>{e.preventDefault();const {makesText,...rest}=p;run({type:"profile.update",adminTitle,setupTeams,enableBDC,profile:{...rest,makes:[...new Set(makesText.split(",").map(s=>s.trim()).filter(Boolean))]}});}}>
      <div className="perf-form-grid"><label>Dealership name<input required maxLength="100" value={p.name} onChange={e=>field("name",e.target.value)}/></label><label>Dealership type<select value={p.kind} onChange={e=>field("kind",e.target.value)}><option>Franchise</option><option>Independent</option><option>Dealer group location</option></select></label><label>Training cadence<select value={p.frequency} onChange={e=>field("frequency",e.target.value)}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label></div>
      <h3>Dealership organization</h3>
      <label>Your leadership title<select value={adminTitle} onChange={e=>setAdminTitle(e.target.value)}><option>GM</option><option>GSM</option></select></label>
      <p className="muted">GM / GSM → New and Used Car Managers (if applicable) → Sales Managers → Closers → Sales Staff. BDC is a separate team with BDC Manager and BDC Staff.</p>
      <label><input type="checkbox" checked={setupTeams} onChange={e=>setSetupTeams(e.target.checked)}/> Create missing department teams from these settings</label>
      <label><input type="checkbox" checked={enableBDC} onChange={e=>{setEnableBDC(e.target.checked);if(e.target.checked)setSetupTeams(true);}}/> Set up a BDC (Business Development Center)</label>
      <button type="button" className="btn btn-secondary" onClick={onTeam}>Assign and invite dealership staff</button>
      <strong>Sales tracks</strong><div className="perf-check-grid">{[["new","New vehicle sales"],["used","Pre-owned / multi-brand"]].map(([id,label])=><label key={id}><input type="checkbox" checked={p.segments.includes(id)} onChange={e=>field("segments",e.target.checked?[...p.segments,id]:p.segments.filter(s=>s!==id))}/>{label}</label>)}</div>
      <label>Manufacturer makes (comma separated)<input value={p.makesText} onChange={e=>field("makesText",e.target.value)} placeholder="Ford, Lincoln, Toyota"/></label>
      <label>Dealership sales process<textarea rows="4" maxLength="2000" value={p.process} onChange={e=>field("process",e.target.value)}/></label><label>Coaching guidelines<textarea rows="4" maxLength="2000" value={p.guidelines} onChange={e=>field("guidelines",e.target.value)}/></label>
      <button className="btn btn-primary" disabled={busy||!p.segments.length}>Save Dealership Settings</button>
    </form></section>;
}
