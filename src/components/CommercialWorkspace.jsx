import React,{useEffect,useRef,useState} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {academyRequest,billingRequest,getMfa,enrollMfa,verifyMfa} from "../performance/api";
import {BEGINNER_MODULES} from "../data/beginnerModules";
import {ADVANCED_MODULES} from "../data/advancedModules";
import {formatUsd} from "../data/dealershipPlans";
import ScriptBuilder from "./ScriptBuilder";
import {ProspectingLessons} from "../performance/ProspectingCenter";
import ObjectionCrusher from "./ObjectionCrusher";
import PerformanceCoach from "../performance/PerformanceCoach";
const modules=[...BEGINNER_MODULES,...ADVANCED_MODULES];
const dates=v=>v?new Date(v).toLocaleDateString():"—";
function AcademyLearner({token,id}){
 const [data,setData]=useState(null),[moduleId,setModuleId]=useState(0),[challenge,setChallenge]=useState(null),[answers,setAnswers]=useState([]),[result,setResult]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[practice,setPractice]=useState(false),[tool,setTool]=useState("");
 useEffect(()=>{let alive=true;academyRequest(token,"view",{enrollmentId:id}).then(v=>{if(alive){setData(v);setModuleId(v.nextModule??18)}}).catch(e=>alive&&setError(e.message));return()=>{alive=false}},[id,token]);
 async function run(action,fields={}){setBusy(true);setError("");try{const out=await academyRequest(token,action,{enrollmentId:id,...fields});if(out.challenge){setChallenge(out.challenge);setAnswers(Array(out.challenge.questions.length).fill(null));setResult(null);}else if(action==="submit"){setResult(out);setChallenge(null);}const v=await academyRequest(token,"view",{enrollmentId:id});setData(v);return out;}catch(e){setError(e.message);}finally{setBusy(false);}}
 if(!data)return <p role={error?"alert":"status"}>{error||"Loading Academy…"}</p>;
 const e=data.enrollment,active=!e.graduated_at&&new Date(e.expires_at)>new Date(),module=modules.find(m=>m.id===moduleId);
 return <div className="perf-stack">
  <section className="perf-panel"><div className="perf-heading"><div><h2>{e.dealership} · Academy</h2><p className="muted">{e.graduated_at?"Graduated "+dates(e.graduated_at):"Enrollment expires "+dates(e.expires_at)}</p></div><span className="perf-chip">{data.progress.filter(p=>p.completed_at).length}/19 complete</span></div>
  {e.graduated_at&&<p>Graduation recorded by your dealership manager. Continue development with a licensed Performance seat.</p>}
  {!active&&!e.graduated_at&&<p>Enrollment closed. Contact your dealership manager.</p>}
  <div className="perf-form-grid"><label>Module<select value={moduleId} disabled={busy} onChange={v=>{setModuleId(Number(v.target.value));setChallenge(null);setResult(null);setPractice(false);}}>{modules.map(m=><option value={m.id} disabled={data.nextModule!==null&&m.id>data.nextModule} key={m.id}>{m.id}. {m.title}{data.progress.some(p=>p.module_id===m.id&&p.completed_at)?" ✓":""}</option>)}</select></label></div>
  {result&&<p className={result.passed?"perf-success":"perf-error"} role="status">Assessment: {result.score}% · {result.passed?"Passed":"Review and try again"}</p>}
  <div className="lesson-content"><ReactMarkdown remarkPlugins={[remarkGfm]}>{module.lesson}</ReactMarkdown></div>
  {active&&moduleId===0&&<button className="btn btn-primary" disabled={busy} onClick={async()=>{if(await run("orientation"))setModuleId(1);}}>Complete orientation</button>}
  {active&&moduleId>0&&!challenge&&<div className="perf-actions"><button className="btn btn-primary" disabled={busy} onClick={()=>run("start",{moduleId})}>Start Verified Assessment</button><button className="btn btn-secondary" onClick={()=>setPractice(v=>!v)}>{practice?"Close AI practice":"Practice with AI coach"}</button>{result?.passed&&moduleId<18&&<button className="btn btn-secondary" onClick={()=>{setModuleId(moduleId+1);setResult(null);setPractice(false);}}>Next module</button>}</div>}
  </section>
  {challenge&&<section className="perf-panel"><h3>Academy competency assessment</h3><p className="muted">Pass at 70% or higher. This attempt expires after 30 minutes.</p><form className="perf-form" onSubmit={ev=>{ev.preventDefault();run("submit",{challengeId:challenge.id,answers});}}>{challenge.questions.map((q,i)=><fieldset key={i}><legend>{q.question}</legend>{q.options.map((option,j)=><label key={j}><input type="radio" name={"academy-"+i} checked={answers[i]===j} onChange={()=>setAnswers(a=>a.map((x,k)=>k===i?j:x))}/>{option}</label>)}</fieldset>)}<button className="btn btn-primary" disabled={busy||answers.some(x=>x===null)}>Submit for server scoring</button></form></section>}
  {active&&<section className="perf-panel"><div className="perf-actions"><button className="btn btn-secondary" onClick={()=>setTool(tool==="script"?"":"script")}>Script Builder</button><button className="btn btn-secondary" onClick={()=>setTool(tool==="objection"?"":"objection")}>Objection Crusher</button><button className="btn btn-secondary" onClick={()=>setTool(tool==="prospecting"?"":"prospecting")}>Prospecting &amp; Marketing</button></div>{tool==="prospecting"&&<><ProspectingLessons onLesson={id=>{if(data.nextModule===null||id<=data.nextModule){setModuleId(id);setChallenge(null);setResult(null);setPractice(false);setTool("");}}} maxModule={data.nextModule??18}/><ScriptBuilder marketing isDemo={false} token={token} locationId={e.location_id}/></>}{tool==="script"&&<ScriptBuilder isDemo={false} token={token} locationId={e.location_id}/ >}{tool==="objection"&&<ObjectionCrusher isDemo={false} token={token} locationId={e.location_id}/>}</section>}
  {practice&&active&&<PerformanceCoach key={moduleId} view={{locationId:e.location_id,profile:{segments:[],makes:[]}}} token={token} isDemo={false} education={{moduleId,track:"universal"}} onChange={async()=>{}}/>}
  {error&&<p role="alert" className="perf-error">{error}</p>}
 </div>;
}
export function Security({onMfaReady}){
 const [state,setState]=useState(null),[setup,setSetup]=useState(null),[code,setCode]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{let alive=true;getMfa().then(v=>alive&&setState(v)).catch(e=>alive&&setError(e.message));return()=>{alive=false}},[]);
 async function start(){setBusy(true);setError("");try{setSetup(await enrollMfa());}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function finish(e){e.preventDefault();setBusy(true);setError("");try{await verifyMfa(setup.id,code);setSetup(null);setCode("");setState(await getMfa());onMfaReady?.();}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="perf-panel"><h2>Account security</h2><p className="muted">A verified authenticator protects dealership and billing access. Keep the authenticator recovery options somewhere safe.</p>
 {state?.currentLevel==="aal2"?<p className="perf-success">Authenticator verified for this session.</p>:!setup&&<button className="btn btn-primary" disabled={busy} onClick={start}>Set up authenticator</button>}
 {setup&&<form className="perf-form" onSubmit={finish}><p>Scan this private QR code with your authenticator app.</p><img src={setup.totp.qr_code} alt="Private authenticator QR code" style={{width:180,height:180,background:"white"}}/><label>Six-digit code<input inputMode="numeric" pattern="[0-9]{6}" required value={code} onChange={e=>setCode(e.target.value)}/></label><button className="btn btn-primary" disabled={busy}>Verify authenticator</button></form>}
 {error&&<p role="alert" className="perf-error">{error}</p>}</section>;
}
export default function CommercialWorkspace({token,teams,teamLocationId,onRefreshPerformance}){
 const [locations,setLocations]=useState([]),[loc,setLoc]=useState(""),[enabled,setEnabled]=useState(false),[billing,setBilling]=useState(null),[enrollments,setEnrollments]=useState([]),[managerRows,setManagerRows]=useState([]),[learning,setLearning]=useState(""),[tab,setTab]=useState("academy");
 const [invite,setInvite]=useState(""),[name,setName]=useState(""),[email,setEmail]=useState(""),[enrollmentId,setEnrollmentId]=useState(""),[inviteResult,setInviteResult]=useState(""),[team,setTeam]=useState(""),[tier,setTier]=useState("dealership"),[qty,setQty]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const pending=useRef(null);
 async function load(){const [b,a]=await Promise.all([billingRequest(token,"locations"),academyRequest(token,"locations")]);setLocations(b.locations);setEnabled(b.enabled);setEnrollments(a.enrollments);setLoc(old=>b.locations.some(l=>l.id===old)?old:b.locations[0]?.id||"");}
 useEffect(()=>{let alive=true;Promise.all([billingRequest(token,"locations"),academyRequest(token,"locations")]).then(([b,a])=>{if(alive){setLocations(b.locations);setEnabled(b.enabled);setEnrollments(a.enrollments);setLoc(b.locations[0]?.id||"")}}).catch(e=>alive&&setError(e.message));return()=>{alive=false}},[token]);
 async function loadManager(id=loc){if(!id)return;const [b,a]=await Promise.all([billingRequest(token,"status",{locationId:id}),academyRequest(token,"manager",{locationId:id})]);setBilling(b);setManagerRows(a.enrollments);}
 useEffect(()=>{let alive=true;setBilling(null);setManagerRows([]);setEnrollmentId("");setInviteResult("");setTeam("");pending.current=null;if(loc)Promise.all([billingRequest(token,"status",{locationId:loc}),academyRequest(token,"manager",{locationId:loc})]).then(([b,a])=>{if(alive){setBilling(b);setManagerRows(a.enrollments)}}).catch(e=>alive&&setError(e.message));return()=>{alive=false}},[loc,token]);
 async function run(fn){setBusy(true);setError("");setNotice("");try{await fn();}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function checkout(product){
  const payload=product==="academy"?{product,locationId:loc,quantity:Number(qty)}:{product,locationId:loc,tierId:tier};const key=JSON.stringify(payload);
  if(pending.current?.key!==key)pending.current={key,requestId:crypto.randomUUID()};
  const out=await billingRequest(token,"checkout",{...payload,requestId:pending.current.requestId});
  const dest=new URL(out.url);if(dest.protocol!=="https:"||dest.hostname!=="checkout.stripe.com")throw Error("Invalid checkout destination.");
  window.location.assign(out.url);
 }
 async function portal(){const out=await billingRequest(token,"portal",{locationId:loc}),dest=new URL(out.url);if(dest.protocol!=="https:"||dest.hostname!=="billing.stripe.com")throw Error("Invalid portal destination.");window.location.assign(out.url);}
 async function redeem(e){e.preventDefault();await run(async()=>{const out=await academyRequest(token,"redeem",{code:invite.trim()});setInvite("");await load();setLearning(out.enrollmentId);setTab("academy");setNotice("Academy enrollment activated.");});}
 return <div className="perf-stack"><section className="perf-panel"><div className="perf-heading"><div><h1>Pocket Closer Account</h1><p className="muted">Academy, Performance, billing and account security.</p></div><button className="btn btn-secondary" onClick={()=>run(onRefreshPerformance)} disabled={busy}>Open licensed Performance</button></div>
 <div className="perf-tabs">{[["academy","Academy"],...(locations.length?[["billing","Dealership Billing"],["training","Manage Trainees"]]:[]),["security","Account Security"]].map(([id,label])=><button className={"perf-tab "+(tab===id?"active":"")} key={id} onClick={()=>setTab(id)}>{label}</button>)}</div>
 {locations.length>0&&<label>Managed dealership<select value={loc} onChange={e=>setLoc(e.target.value)}>{locations.map(l=><option value={l.id} key={l.id}>{l.name}</option>)}</select></label>}
 {new URLSearchParams(window.location.search).has("checkout")&&<p className="notice-banner">Checkout status is confirmed by verified payment records, not this return page. Refresh below after payment.</p>}</section>
 {tab==="academy"&&<><section className="perf-panel"><h2>My Academy enrollments</h2>{enrollments.length?enrollments.map(e=><div className="perf-row" key={e.id}><div><strong>{e.dealership}</strong><p>{e.graduated_at?"Graduated "+dates(e.graduated_at):"Ends "+dates(e.expires_at)}</p></div><button className="btn btn-secondary" onClick={()=>setLearning(e.id)}>Open training</button></div>):<p className="muted">No paid enrollment assigned. Ask your manager for an Academy invitation.</p>}
 <form className="perf-inline perf-wrap" onSubmit={redeem}><label>Academy invitation code<input value={invite} onChange={e=>setInvite(e.target.value)} required/></label><button className="btn btn-primary" disabled={busy}>Redeem Academy enrollment</button></form></section>{learning&&<AcademyLearner key={learning} id={learning} token={token}/>}</>}
 {tab==="billing"&&billing&&<section className="perf-panel"><h2>Dealership Billing</h2><div className="notice-banner">{enabled?"Stripe TEST mode — no real charges.":"Checkout is disabled until Stripe test mode is connected."}</div>
 <div className="perf-metrics"><div className="perf-metric"><span>Performance license</span><strong>{billing.active?"Active":"Not active"}</strong></div><div className="perf-metric"><span>Academy credits available</span><strong>{billing.credits.available}</strong></div></div>
 <div className="perf-form-grid"><label>Performance plan<select value={tier} onChange={e=>setTier(e.target.value)}>{billing.plans.performance.map(p=><option key={p.id} value={p.id}>{p.name} · {p.capacity} seats · {formatUsd(p.monthlyCents)}/mo</option>)}</select></label><button className="btn btn-primary" disabled={!enabled||busy||billing.active} onClick={()=>run(()=>checkout("performance"))}>Start test subscription</button></div>
 <div className="perf-form-grid"><label>Academy enrollments ({formatUsd(billing.active?billing.plans.academyMember:billing.plans.academyStandard)} each)<input type="number" min="1" max="500" step="1" value={qty} onChange={e=>setQty(e.target.value)}/></label><button className="btn btn-primary" disabled={!enabled||busy||!Number.isInteger(Number(qty))||Number(qty)<1||Number(qty)>500} onClick={()=>run(()=>checkout("academy"))}>Test purchase {formatUsd((billing.active?billing.plans.academyMember:billing.plans.academyStandard)*(Number(qty)||0))}</button></div>
 <div className="perf-actions"><button className="btn btn-secondary" onClick={()=>run(()=>loadManager())} disabled={busy}>Refresh verified status</button><button className="btn btn-secondary" disabled={!enabled||busy||!billing.orders.length} onClick={()=>run(portal)}>Manage Stripe test billing</button></div>
 <h3>Recent orders</h3>{billing.orders.map(o=><p key={o.id}>{o.item.replaceAll("_"," ")} × {o.quantity} · {o.state} · {dates(o.created_at)}</p>)}</section>}
 {tab==="training"&&<section className="perf-panel"><h2>Academy enrollment management</h2><p className="muted">Assign paid credits, track module completion, and approve graduation. The Performance seat is a separate license.</p>
 <form className="perf-form" onSubmit={e=>{e.preventDefault();run(async()=>{const out=await academyRequest(token,"invite",{locationId:loc,enrollmentId,name,email});setInviteResult(out.code);setName("");setEmail("");setEnrollmentId("");await loadManager();});}}>
 <label>Unused credit<select required value={enrollmentId} onChange={e=>setEnrollmentId(e.target.value)}><option value="">Choose paid enrollment</option>{managerRows.filter(r=>!r.user_id&&!r.invite_expires&&!r.revoked_at).map((r,i)=><option key={r.id} value={r.id}>Available enrollment {i+1}</option>)}</select></label>
 <label>Trainee name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Verified invitation email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button className="btn btn-primary" disabled={busy||!enrollmentId}>Create trainee invitation</button></form>
 {inviteResult&&<div className="perf-subpanel"><strong>Private invitation code — share securely once</strong><input readOnly value={inviteResult} onFocus={e=>e.target.select()}/><p>They sign in with the invited email and redeem this in Academy. No automatic email is sent.</p></div>}
 {teamLocationId===loc&&teams.length>0&&<label>Performance team for graduate<select value={team} onChange={e=>setTeam(e.target.value)}><option value="">Choose team</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
 <div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Trainee</th><th>Completion</th><th>Action</th></tr></thead><tbody>{managerRows.map(r=><tr key={r.id}><td>{r.name}<br/><small>{r.revoked_at?"Revoked":r.graduated_at?"Graduated":r.invite_expires?"Invited":r.user_id?"Active":"Unassigned"}</small></td><td>{r.completed}/19</td><td>
 {r.invite_expires&&!r.user_id&&<button className="btn btn-secondary perf-small" disabled={busy} onClick={()=>run(async()=>{await academyRequest(token,"revokeInvite",{locationId:loc,enrollmentId:r.id});await loadManager();})}>Revoke invite</button>}
 {r.user_id&&!r.graduated_at&&!r.revoked_at&&r.completed===19&&<button className="btn btn-primary perf-small" disabled={busy} onClick={()=>{if(window.confirm("Confirm this trainee has completed the required development and is ready to graduate?"))run(async()=>{await academyRequest(token,"graduate",{locationId:loc,enrollmentId:r.id});await loadManager()});}}>Approve graduation</button>}
 {r.user_id&&!r.revoked_at&&!r.has_seat&&team&&billing?.active&&<button className="btn btn-secondary perf-small" disabled={busy} onClick={()=>run(async()=>{await academyRequest(token,"activatePerformance",{locationId:loc,enrollmentId:r.id,teamId:team});await loadManager()})}>Assign Performance seat</button>}
 </td></tr>)}</tbody></table></div></section>}
 {tab==="security"&&<Security onMfaReady={()=>run(async()=>{await load();if(loc)await loadManager();})}/>}
 {error&&<p role="alert" className="perf-error">{error}</p>}{notice&&<p role="status" className="perf-success">{notice}</p>}
 </div>;
}
