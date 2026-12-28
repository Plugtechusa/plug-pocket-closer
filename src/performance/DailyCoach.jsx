import React,{useEffect,useRef,useState} from "react";
import {SKILLS} from "./learning";
import {ACTIVITY_FIELDS,DEFAULT_TARGETS,emptyCounts,localDay,dailyProgress,coachingFocus,prospectingSummary} from "./prospecting";
import {BLOCKERS,COMMITMENTS,skillName,labelFor,createDailyPlan,parseOfflineTotals,validUpdates} from "./dailyCoach";
import {trainingToolRequest} from "./api";

function privateState(view){
 return {prospectingReports:view.prospecting?.reports||[],prospectingTargets:view.prospecting?.targets||[],prospectingGoals:view.prospecting?.goals||[],dailyCoachDays:view.dailyCoach?.days||[],dailyCoachMemory:view.dailyCoach?.memory?[view.dailyCoach.memory]:[]};
}
const fieldLabel=key=>ACTIVITY_FIELDS.find(([k])=>k===key)?.[1]||key;
const labels={knowledge:"Knowledge check",roleplay:"Customer roleplay",objections:"Objection Crusher"};
const focusChoices=SKILLS.map(s=>[s.id,s.name]);
const Choice=({label,value,choices,onChange,disabled})=><label className="perf-label">{label}<select value={value} disabled={disabled} onChange={e=>onChange(e.target.value)}>{choices.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>;

function DevelopmentMemory({memory,plan,run,busy}){
 const [focus,setFocus]=useState(memory?.focus||plan.skill),[blocker,setBlocker]=useState(memory?.blocker||"none"),[commitment,setCommitment]=useState(memory?.commitment||"none");
 return <section className="perf-panel"><h3>What my coach remembers</h3><p className="muted">Private development priorities, recent check-ins and training evidence personalize your coaching. Conversations are not kept in long-term memory. Review or clear your saved priorities at any time.</p><form className="perf-form" onSubmit={e=>{e.preventDefault();run({type:"daily.remember",focus,blocker,commitment});}}>
 <Choice label="My development objective" choices={focusChoices} value={focus} onChange={setFocus} disabled={busy}/>
 <Choice label="Recurring barrier" choices={BLOCKERS} value={blocker} onChange={setBlocker} disabled={busy}/>
 <Choice label="Commitment to improve" choices={COMMITMENTS} value={commitment} onChange={setCommitment} disabled={busy}/>
 <div className="perf-actions"><button type="submit" className="btn btn-secondary" disabled={busy}>Save coaching priority</button><button type="button" className="btn btn-secondary" disabled={busy} onClick={()=>{if(window.confirm("Clear your saved coaching priorities, daily plans and shared commitments? Your activity reports, goals and scored practice remain."))run({type:"daily.clearMemory"});}}>Clear coach memory</button></div>
 </form></section>;
}
function EveningReview({day,report,reflection,targets,run,busy,onProspecting,onChat}){
 const [blocker,setBlocker]=useState(reflection?.blocker||""),[commitment,setCommitment]=useState(reflection?.commitment||"none"),[share,setShare]=useState(reflection?.share||false);
 const focus=coachingFocus(report,targets);
 return <section className="perf-panel"><div className="perf-heading"><div><h3>Evening debrief</h3><p className="muted">Reflect on the day and agree on a next step.</p></div>{reflection&&<span className="perf-status ok">Review saved</span>}</div>
 {!report?<><p>Save today's actual activity totals before reviewing your results.</p><div className="perf-actions"><button className="btn btn-primary" onClick={onProspecting}>Enter activity totals</button><button className="btn btn-secondary" onClick={()=>onChat("checkin")}>Tell my coach</button></div></>:<>
 <div className="perf-subpanel"><strong>{focus.title}</strong><p>{focus.question}</p><p>{focus.action}</p></div>
 <form className="perf-form" onSubmit={e=>{e.preventDefault();run({type:"daily.reflect",day,blocker,commitment,share});}}>
 <Choice label="What most affected your opportunities?" value={blocker} choices={[["","Choose what happened"],...BLOCKERS]} onChange={setBlocker} disabled={busy}/>
 <Choice label="What will you commit to next?" value={commitment} choices={COMMITMENTS} onChange={setCommitment} disabled={busy}/>
 <label className="perf-answer"><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)} disabled={busy}/> Share this commitment and training completion with my authorized manager</label>
 <small className="muted">Your barrier selection and private coaching conversation are not included in the shared commitment.</small>
 <div className="perf-actions"><button className="btn btn-primary" disabled={busy||!blocker}>{reflection?"Update evening review":"Save evening review"}</button><button type="button" className="btn btn-secondary" onClick={()=>onChat("coach")}>Discuss with my coach</button></div></form></>}
 </section>;
}
function offlineReply(message,mode,report,targets,plan){
 const updates=mode==="checkin"?parseOfflineTotals(message):[];
 if(mode==="checkin")return {reply:updates.length?"I found these explicit activity totals. Review them below before saving. If any activity is missing, enter it separately.":"Please give completed totals for today, such as 20 outbound calls, 4 follow-ups, 2 appointments set. I cannot infer unclear or incremental counts in offline mode.",updates,focus:"none",blocker:"none",commitment:"none"};
 const focus=coachingFocus(report,targets);
 return {reply:report?focus.question+" "+focus.action:"Let's start with a practical priority: "+plan.drill+" What would help you make progress today?",updates:[],focus:report?focus.skill:plan.skill,blocker:"none",commitment:"none"};
}
function CoachConversation({view,day,report,targets,plan,token,isDemo,run,busy,mode,setMode,onTraining}){
 const [enabled,setEnabled]=useState(false),[offline,setOffline]=useState(false),[checking,setChecking]=useState(!isDemo),[history,setHistory]=useState([]),[message,setMessage]=useState(""),[pending,setPending]=useState(null),[suggestion,setSuggestion]=useState(null),[working,setWorking]=useState(false),[error,setError]=useState(""),[retry,setRetry]=useState(null);
 const active=useRef(false),live=enabled&&!isDemo&&!offline;
 useEffect(()=>{let live=true;if(isDemo){setChecking(false);return;}trainingToolRequest(token,view.locationId,{action:"personal.status"}).then(v=>{if(live)setEnabled(v.enabled===true);}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setChecking(false);});return()=>{live=false}},[isDemo,token,view.locationId]);
 async function talk(e,previous=null){e?.preventDefault();if(active.current||pending||(!previous&&!message.trim())||checking)return;active.current=true;setWorking(true);setError("");
  const input=previous?.message||message.trim();let request=previous;
  try{
   if(live&&!request)request={action:"personal.chat",requestId:crypto.randomUUID(),date:day,message:input,history:history.slice(-4),mode};
   const result=live?await trainingToolRequest(token,view.locationId,request):offlineReply(input,mode,report,targets,plan);
   setHistory(old=>[...old,{role:"user",text:input},{role:"coach",text:result.reply}].slice(-12));setMessage("");setRetry(null);
   setSuggestion(result.focus!=="none"?{focus:result.focus,blocker:result.blocker,commitment:result.commitment}:null);
   if(result.updates.length)setPending(result.updates);
  }catch(err){setError(err.message||"Coaching is temporarily unavailable.");setRetry(!err.status||err.status===500?request:null);}
  finally{active.current=false;setWorking(false);}
 }
 async function confirmTotals(){if(!validUpdates(pending))return;const out=await run({type:"daily.confirmActivity",day,updates:pending});if(out){setPending(null);setHistory(old=>[...old.slice(0,-1),{role:"coach",text:old.at(-1).text+" Your reviewed totals have been saved."}]);}}
 return <section className="perf-panel" id="daily-conversation"><div className="perf-heading"><div><h3>Talk with my sales coach</h3><p className="muted">Ask about a selling challenge or report completed activity totals in your own words.</p></div><span className="perf-chip">{checking?"Checking availability":live?"Live AI · shared usage limits":"Guided offline mode"}</span></div>
 <div className="perf-tabs" aria-label="Conversation mode">{[["coach","Get coaching"],["checkin","Report activities"]].map(([key,label])=><button type="button" key={key} disabled={working||!!pending} className={"perf-tab "+(mode===key?"active":"")} aria-pressed={mode===key} onClick={()=>{setMode(key);setRetry(null);setError("");}}>{label}</button>)}</div>
 {enabled&&!isDemo&&<button className="btn btn-secondary perf-small" type="button" disabled={working||!!pending} onClick={()=>{setOffline(v=>!v);setRetry(null);setError("");setHistory([]);setSuggestion(null);}}>{live?"Switch to offline guidance":"Use live AI"}</button>}
 <p className="muted">Do not enter customer names, contact details, addresses, VINs or other identifiers. {live?"Your message and bounded, de-identified sales and training context are sent to AI for this response.":"Offline guidance uses fixed recommendations and recognizes only clearly stated numeric totals."} No raw conversation transcript is saved to your long-term coaching memory.</p>
 {history.length>0&&<div className="perf-transcript" role="log" aria-label="Personal coach conversation" aria-live="polite">{history.map((m,i)=><div className={"perf-bubble "+(m.role==="user"?"rep":"customer")} key={i}><strong>{m.role==="user"?"You":"Pocket Closer"}</strong><p className="perf-preserve">{m.text}</p></div>)}</div>}
 {pending&&<div className="perf-subpanel"><h4>Review suggested activity totals</h4><p>These are proposed totals for {day}, not additions. Existing fields not listed remain unchanged; if no report exists, other fields start at zero. Review carefully.</p><div className="prospect-fields">{pending.map((r,i)=><label className="perf-label" key={r.key}>{fieldLabel(r.key)}<input type="number" min="0" max="1000" step="1" value={r.count} disabled={busy} onChange={e=>setPending(old=>old.map((x,j)=>j===i?{...x,count:e.target.value===""?"":Number(e.target.value)}:x))}/></label>)}</div><div className="perf-actions"><button type="button" className="btn btn-primary" disabled={busy||!validUpdates(pending)} onClick={confirmTotals}>Confirm and save totals</button><button type="button" className="btn btn-secondary" disabled={busy} onClick={()=>setPending(null)}>Discard suggestion</button></div></div>}
 {suggestion&&!pending&&<div className="perf-subpanel"><strong>Suggested development focus: {skillName(suggestion.focus)}</strong><div className="perf-actions"><button className="btn btn-secondary perf-small" disabled={busy||working} onClick={async()=>{const out=await run({type:"daily.remember",...suggestion});if(out)setSuggestion(null);}}>Remember this priority</button><button className="btn btn-secondary perf-small" disabled={busy||working} onClick={()=>onTraining(suggestion.focus,"knowledge")}>Practice skill</button><button className="link-btn" onClick={()=>setSuggestion(null)}>Dismiss</button></div></div>}
 <form className="perf-form" onSubmit={talk}><label>Message to my coach<textarea rows={3} maxLength={700} value={message} disabled={working||!!pending||!!retry} onChange={e=>setMessage(e.target.value)} placeholder={mode==="checkin"?"Example: I made 20 outbound calls, 5 follow-ups, 2 appointments set and 1 social post.":"Example: I am making calls but struggling to get appointments."}/></label>
 <div className="perf-actions"><button className="btn btn-primary" disabled={checking||working||busy||!!pending||!!retry||!message.trim()}>{working?"Coaching…":"Send to coach"}</button>{retry&&<button type="button" className="btn btn-secondary" disabled={working} onClick={()=>talk(null,retry)}>Retry same request</button>}{(history.length>0||retry)&&<button type="button" className="btn btn-secondary" disabled={working||!!pending} onClick={()=>{setHistory([]);setMessage("");setRetry(null);setSuggestion(null);setError("");}}>New conversation</button>}</div></form>
 {error&&<p role="alert" className="perf-error">{error}</p>}
 </section>;
}
export default function DailyCoach({view,run,busy,token,isDemo,onTraining,onProspecting}){
 const day=localDay(),uid=view.actor.id,now=new Date().toISOString();
 const record=view.dailyCoach?.days?.find(d=>d.day===day),memory=view.dailyCoach?.memory;
 const profile=view.profiles.find(p=>p.userId===uid),plan=record?.plan||createDailyPlan(privateState(view),uid,day,now,profile);
 const report=view.prospecting?.reports?.find(r=>r.userId===uid&&r.day===day);
 const targets=view.prospecting?.targets?.find(t=>t.userId===uid)?.targets||DEFAULT_TARGETS;
 const progress=dailyProgress(report?.counts||emptyCounts(),targets);
 const month=prospectingSummary(view.prospecting?.reports||[],uid,day.slice(0,7)+"-01",day),goal=view.prospecting?.goals?.find(g=>g.month===day.slice(0,7));
 const [mode,setMode]=useState("coach"),[showChat,setShowChat]=useState(false);
 const chatRef=useRef(null);
 function openChat(next){setMode(next);setShowChat(true);requestAnimationFrame(()=>chatRef.current?.scrollIntoView({behavior:"smooth",block:"start"}));}
 const complete=record?.trainingComplete===true;
 return <div className="perf-stack daily-coach">
 <section className="perf-panel daily-hero"><div className="perf-heading"><div><div className="perf-kicker">YOUR DAILY SALES COACH</div><h2>Today's game plan</h2><p>Prepare, take action, reflect. Your development is a daily habit.</p></div><span className="perf-chip">{day}</span></div><div className="perf-metrics"><div className="perf-metric"><span>Monthly vehicles reported</span><strong>{month.days?month.totals.sold:"—"}{goal?.sales>0?" / "+goal.sales:""}</strong></div><div className="perf-metric"><span>Daily activity target progress</span><strong>{report&&progress.percent!==null?progress.percent+"%":"—"}</strong></div><div className="perf-metric"><span>Today's assessed practice</span><strong>{complete?"Complete":"Pending"}</strong></div></div>
 <div className="perf-actions">{!record?.startedAt&&<button className="btn btn-primary" disabled={busy} onClick={()=>run({type:"daily.start",day})}>Start my day</button>}{record?.startedAt&&<span className="perf-status ok">Day started</span>}<button className="btn btn-secondary" onClick={()=>openChat("coach")}>Talk with my coach</button></div></section>
 <section className="perf-panel"><h3>Morning training · {plan.minutes} minutes</h3><p className="muted">{plan.reason}</p><div className="perf-subpanel"><div className="perf-heading"><strong>{skillName(plan.skill)} — {labels[plan.training]}</strong>{complete&&<span className="perf-status ok">Assessed practice recorded</span>}</div><p>{plan.drill}</p><div className="perf-actions"><button className="btn btn-primary" disabled={busy} onClick={async()=>{if(record?.startedAt||await run({type:"daily.start",day}))onTraining(plan.skill,plan.training);}}>{complete?"Practice again":"Start focused practice"}</button>{plan.training==="roleplay"&&!complete&&<button className="btn btn-secondary" disabled={busy} onClick={async()=>{if(record?.startedAt||await run({type:"daily.start",day}))onTraining(plan.skill,"knowledge");}}>Knowledge practice instead</button>}</div><small className="muted">Completion uses saved scored practice after you start this plan. Demo roleplay itself is unscored.</small></div></section>
 <section className="perf-panel"><h3>On the floor · activity and marketing</h3>{plan.followThrough!=="none"&&<div className="perf-subpanel"><strong>Follow through on your last commitment</strong><p>{labelFor(COMMITMENTS,plan.followThrough)}</p></div>}<div className="prospect-target-list">{Object.entries(targets).filter(([,v])=>v>0).map(([key,count])=><div key={key} className="perf-subpanel perf-row"><span>{fieldLabel(key)}</span><strong>{report?report.counts[key]:"—"} / {count}</strong></div>)}</div>
 <div className="perf-actions"><button className="btn btn-primary" onClick={onProspecting}>Open Prospecting Center</button><button className="btn btn-secondary" onClick={()=>openChat("checkin")}>Report activity by conversation</button></div><small className="muted">Self-reported activity, not verified results. Missing reports are not treated as zero.</small></section>
 <EveningReview key={day+JSON.stringify(record?.reflection)} day={day} report={report} reflection={record?.reflection} targets={targets} run={run} busy={busy} onProspecting={onProspecting} onChat={openChat}/>
 <div ref={chatRef}>{showChat&&<CoachConversation key={uid+day} view={view} day={day} report={report} targets={targets} plan={plan} token={token} isDemo={isDemo} run={run} busy={busy} mode={mode} setMode={setMode} onTraining={onTraining}/>}</div>
 <DevelopmentMemory key={JSON.stringify(memory)+plan.skill} memory={memory} plan={plan} run={run} busy={busy}/>
 <section className="perf-panel"><h3>Recent daily development</h3>{(view.dailyCoach?.days||[]).length===0?<p className="muted">Start a day or save an evening review to build your coaching history.</p>:<div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Date</th><th>Focus</th><th>Training</th><th>Evening review</th></tr></thead><tbody>{view.dailyCoach.days.slice(0,7).map(r=><tr key={r.day}><td>{r.day}</td><td>{skillName(r.plan?.skill)}</td><td>{r.trainingComplete?"Recorded":"Not recorded"}</td><td>{r.reflection?"Saved":"Pending"}</td></tr>)}</tbody></table></div>}</section>
 </div>;
}
