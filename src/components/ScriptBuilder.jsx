import React,{useEffect,useState} from "react";
import {SCRIPT_GOALS,SCRIPT_CHANNELS,SCRIPT_TONES,composeDemoScript,goalCategory,inferGoal} from "../data/scriptGenerator";
import {trainingToolRequest} from "../performance/api";

export default function ScriptBuilder({token,locationId,isDemo=true,onUseInPlaybook,demoKey="academy",marketing=false}){
 const [description,setDescription]=useState(""),[goal,setGoal]=useState(marketing?"social":"auto"),[channel,setChannel]=useState(marketing?"instagram":"phone"),[tone,setTone]=useState("conversational"),[refinement,setRefinement]=useState("");
 const [result,setResult]=useState(null),[drafts,setDrafts]=useState([]),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[variant,setVariant]=useState(0);
 const key="pocket-closer-demo-scripts:"+demoKey;
 useEffect(()=>{let alive=true;if(isDemo){try{setDrafts(JSON.parse(sessionStorage.getItem(key)||"[]"));}catch{}return;}trainingToolRequest(token,locationId,{action:"list"}).then(v=>{if(alive){setDrafts(v.drafts);setEnabled(v.enabled);}}).catch(e=>alive&&setError(e.message));return()=>{alive=false}},[isDemo,token,locationId,key]);
 const ready=description.trim().length>=8;
 async function generate(short=false,refine=false,forcePreview=false){
  if(!ready||busy)return;setBusy(true);setError("");setNotice("");
  try{
   const next=variant+1, input={description:description.trim(),goal,channel,tone,refinement:(refine?refinement.trim():""),short,previous:refine||short?(result?.script||""):""};
   const report=!isDemo&&enabled&&!forcePreview?await trainingToolRequest(token,locationId,{action:"script",requestId:crypto.randomUUID(),...input}):{...composeDemoScript({...input,variant:next}),preview:true};
   setResult({...report,goal:report.goal||(goal==="auto"?inferGoal(description):goal)});setVariant(next);
   if(report.preview)setNotice("Template preview generated. Live AI is not active in this pilot.");
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 async function copy(){try{await navigator.clipboard.writeText(result.script);setNotice("Copied to clipboard.");}catch{setNotice("Select and copy the text from the script editor.");}}
 async function save(){
  if(!result?.title.trim()||!result?.script.trim())return;
  setBusy(true);setError("");setNotice("");
  try{const draft={title:result.title.trim(),body:result.script.trim()};
   let next;if(isDemo){if(drafts.length>=20)throw Error("Delete a saved draft first (20 maximum).");next=[{...draft,id:crypto.randomUUID(),createdAt:new Date().toISOString()},...drafts];sessionStorage.setItem(key,JSON.stringify(next));}
   else next=(await trainingToolRequest(token,locationId,{action:"save",...draft})).drafts;
   setDrafts(next);setNotice(isDemo?"Saved for this demo browser session.":"Saved to your private drafts.");
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 async function remove(id){setBusy(true);setError("");try{let next;if(isDemo){next=drafts.filter(d=>d.id!==id);sessionStorage.setItem(key,JSON.stringify(next));}else next=(await trainingToolRequest(token,locationId,{action:"delete",id})).drafts;setDrafts(next);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <div className="tool-screen training-tool">
  <h2>{marketing?"Marketing Studio":"Script Builder"}</h2><p className="muted">{marketing?"Describe your goal. Create posts, video scripts, referral requests, reactivation messages or a weekly content plan you can edit and copy. Nothing is posted automatically.":"Describe the conversation you need. Build a script you can edit, save and practice."}</p>
  <div className="training-status">{!isDemo&&enabled?"Live AI · usage limits apply":"Template preview · live AI off"}</div>
  <form className="script-builder-grid" onSubmit={e=>{e.preventDefault();generate();}}>
   <label className="script-builder-field">What are you trying to accomplish?<textarea required maxLength={1200} rows={4} value={description} onChange={e=>setDescription(e.target.value)} placeholder={marketing?"Example: Create an Instagram post introducing me as a helpful Toyota salesperson, with a clear invitation to ask about SUVs.":"Example: Call customers who bought a Honda Accord three years ago and see if they're open to an upgrade."}/><small className="muted">Use fictional details or placeholders. Never enter customer personal information.</small></label>
   <div className="training-fields">
    <label className="script-builder-field">Objective<select value={goal} onChange={e=>{const next=e.target.value;setGoal(next);if(next==="calendar")setChannel("calendar");else if(next==="walkaround")setChannel("video");else if(["social","brand"].includes(next))setChannel("instagram");else if(["referral","reactivation","prospect","appointment","followup"].includes(next))setChannel("phone");else if(["facebook","instagram","tiktok","video","calendar"].includes(channel))setChannel("phone");}}>{SCRIPT_GOALS.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
    <label className="script-builder-field">Channel<select value={channel} onChange={e=>setChannel(e.target.value)}>{SCRIPT_CHANNELS.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
    <label className="script-builder-field">Tone<select value={tone} onChange={e=>setTone(e.target.value)}>{SCRIPT_TONES.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
   </div>
   <button className="btn btn-primary" disabled={!ready||busy}>{busy?"Working…":!isDemo&&enabled?"Generate Script":"Generate Script Preview"}</button>
  </form>
  {result&&<section className="script-output">
   <label className="script-builder-field">Script title<input maxLength={120} value={result.title} onChange={e=>setResult(r=>({...r,title:e.target.value}))}/></label>
   <label className="script-builder-field">Your script{result.preview?" (editable template preview)":""}<textarea maxLength={4000} value={result.script} rows={9} onChange={e=>setResult(r=>({...r,script:e.target.value}))}/></label>
   {result.coachTip&&<p className="muted"><strong>Coach tip:</strong> {result.coachTip}</p>}
   <div className="training-actions"><button className="btn btn-secondary" onClick={()=>generate()} disabled={busy||!ready}>Regenerate</button><button className="btn btn-secondary" onClick={()=>generate(true)} disabled={busy||!ready}>Shorten</button><button className="btn btn-secondary" onClick={copy}>Copy</button><button className="btn btn-primary" onClick={save} disabled={busy||!result.title.trim()||!result.script.trim()}>Save Draft</button></div>
   {!isDemo&&enabled&&<div className="script-builder-field"><label htmlFor="script-refine">Refine your script</label><input id="script-refine" maxLength={300} value={refinement} onChange={e=>setRefinement(e.target.value)} placeholder="Make it warmer, focus on the appointment…"/><button className="btn btn-secondary" disabled={busy||!refinement.trim()} onClick={()=>generate(false,true)}>Refine with AI</button></div>}
   {onUseInPlaybook&&<button className="btn btn-secondary" disabled={busy||!result.title.trim()||!result.script.trim()} onClick={()=>onUseInPlaybook({title:result.title,body:result.script,category:goalCategory[result.goal]||"Phone & internet leads"})}>Send to Playbook Draft</button>}
  </section>}
  {error&&<p role="alert" className="training-error">{error}</p>}{notice&&<p role="status" className="muted">{notice}</p>}
  {drafts.length>0&&<section className="script-output"><h3>Saved drafts</h3>{drafts.map(d=><div className="training-draft" key={d.id}><strong>{d.title}</strong><div className="training-actions"><button className="btn btn-secondary" onClick={()=>{setResult({title:d.title,script:d.body,preview:isDemo,goal:goal==="auto"?inferGoal(description):goal});setNotice("Draft opened for editing.");}}>Open</button><button className="btn btn-secondary" disabled={busy} onClick={()=>remove(d.id)}>Delete</button></div></div>)}</section>}
 </div>;
}
