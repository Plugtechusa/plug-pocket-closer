import React,{useState} from "react";
import {CHANNELS} from "./learning";
import {isManager,isAdmin,canManage} from "./domain";
function Thread({post,view,run,busy,onAssign}){
  const [reply,setReply]=useState(""),[open,setOpen]=useState(false);
  const name=id=>view.members.find(m=>m.id===id)?.name||"Dealership member";
  return <article className="perf-panel"><div className="perf-heading"><div><div className="perf-muted-line">{name(post.authorId)} · {new Date(post.at).toLocaleString()} {post.teamId?"· "+(view.teams.find(t=>t.id===post.teamId)?.name||"Team"):""}{post.channel==="coaching"?" · Private":""}</div><h3>{post.title}</h3></div>{post.pinned&&<span className="perf-chip">Pinned</span>}</div><p className="perf-preserve">{post.body}</p>
    {post.channel==="coaching"&&<p className="muted">Coaching recipient: {name(post.recipientId)}</p>}
    <div className="perf-actions">{post.requiresAck&&<button className="btn btn-secondary perf-small" disabled={busy||post.acknowledgedBy.includes(view.actor.id)} onClick={()=>run({type:"post.ack",postId:post.id})}>{post.acknowledgedBy.includes(view.actor.id)?"Acknowledged ✓":"Acknowledge"}</button>}
      {isManager(view.actor)&&post.requiresAck&&<span className="muted">{post.acknowledgedBy.length} visible acknowledgments</span>}
      <button className="btn btn-secondary perf-small" onClick={()=>setOpen(!open)}>{open?"Hide":"View"} replies ({post.replies.length})</button>
      {isManager(view.actor)&&post.channel!=="coaching"&&<button className="btn btn-secondary perf-small" onClick={()=>onAssign(post)}>Create training assignment</button>}
      {isManager(view.actor)&&(isAdmin(view.actor)||post.authorId===view.actor.id)&&<button className="btn btn-secondary perf-small" disabled={busy} onClick={()=>{if(window.confirm("Archive this message?"))run({type:"post.archive",postId:post.id});}}>Archive</button>}
    </div>
    {open&&<div className="perf-thread">{post.replies.map(r=><div className="perf-subpanel" key={r.id}><strong>{name(r.authorId)}</strong><p className="perf-preserve">{r.body}</p><small className="muted">{new Date(r.at).toLocaleString()}</small></div>)}<form onSubmit={async e=>{e.preventDefault();if(await run({type:"post.reply",postId:post.id,body:reply}))setReply("");}}><label className="perf-label">Reply<textarea required value={reply} rows="2" maxLength="2000" onChange={e=>setReply(e.target.value)}/></label><button className="btn btn-primary perf-small" disabled={busy||!reply.trim()}>Post reply</button></form></div>}
  </article>;
}
export default function Board({view,run,busy,onAssign}){
  const manager=isManager(view.actor),admin=isAdmin(view.actor),[channel,setChannel]=useState("announcements"),[show,setShow]=useState(false);
  const [form,setForm]=useState({title:"",body:"",teamId:admin?"":view.actor.teamIds[0]||"",recipientId:"",pinned:false,requiresAck:false});
  const allowed=view.members.filter(m=>m.role==="rep"&&canManage(view.actor,m));
  const ch=CHANNELS.find(x=>x.id===channel);
  const posts=view.posts.filter(p=>p.channel===channel).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.at.localeCompare(a.at));
  const mayPost=channel==="announcements"?manager:true;
  async function submit(e){e.preventDefault();const clean={...form,channel,teamId:form.teamId||null,recipientId:form.recipientId||null};if(await run({type:"post.create",...clean})){setForm({...form,title:"",body:"",pinned:false,requiresAck:false});setShow(false);}}
  return <div className="perf-stack">
    <div className="perf-heading"><div><h2>Communication Center</h2><p className="muted">Team updates, practice strategies, recognition and scoped private coaching. Do not post real customer information.</p></div>{mayPost&&<button className="btn btn-primary" onClick={()=>setShow(!show)}>{show?"Close post":"New post"}</button>}</div>
    <div className="perf-tabs" role="group" aria-label="Message board channels">{CHANNELS.map(c=><button key={c.id} className={"perf-tab "+(channel===c.id?"active":"")} aria-pressed={channel===c.id} onClick={()=>{setChannel(c.id);setShow(false);}}>{c.name}</button>)}</div>
    <div className="perf-heading"><div><h3>{ch.name}</h3><p className="muted">{ch.description}</p></div></div>
    {show&&mayPost&&<section className="perf-panel"><form className="perf-form" onSubmit={submit}><label>Subject<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      {channel==="coaching"?manager?<label>Salesperson<select required value={form.recipientId} onChange={e=>setForm({...form,recipientId:e.target.value})}><option value="">Select salesperson</option>{allowed.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>:<p className="muted">Only you and authorized managers can see this coaching thread.</p>:
      <label>Audience<select value={form.teamId} onChange={e=>setForm({...form,teamId:e.target.value})}>{admin&&<option value="">Entire dealership</option>}{view.teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
      <label>Message<textarea required rows="4" maxLength="3000" value={form.body} onChange={e=>setForm({...form,body:e.target.value})}/></label>
      {manager&&<div className="perf-check-grid"><label><input type="checkbox" checked={form.pinned} onChange={e=>setForm({...form,pinned:e.target.checked})}/> Pin post</label><label><input type="checkbox" checked={form.requiresAck} onChange={e=>setForm({...form,requiresAck:e.target.checked})}/> Require acknowledgment</label></div>}
      <button className="btn btn-primary" disabled={busy}>Publish message</button></form></section>}
    {posts.map(p=><Thread key={p.id} post={p} view={view} run={run} busy={busy} onAssign={onAssign}/>)}
    {!posts.length&&<p className="perf-empty">Nothing in this channel yet.</p>}
  </div>;
}
