import React,{useState} from "react";
import {authClient,authSession,performanceConfigured,signInPerformance,registerPerformance,sendPasswordReset,finishPasswordReset,verifyMfa,signOutPerformance} from "../performance/api";
export default function VerifiedSignIn({onAuthenticated,onDemo,dealer=false,owner=false,initialForm="login"}){
 const [mode,setMode]=useState(()=>new URLSearchParams(window.location.search).get("verified")==="recovery"?"recovery":initialForm);
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[code,setCode]=useState(""),[factor,setFactor]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 async function submit(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{
  if(mode==="signup"){setNotice(await registerPerformance(email,password,dealer?"dealer":"1"));setMode("login");}
  else if(mode==="reset"){setNotice(await sendPasswordReset(email));setMode("login");}
  else if(mode==="recovery"){await authSession();await finishPasswordReset(password);window.history.replaceState(null,"",window.location.pathname);setNotice("Password updated. Sign in with your new password.");setMode("login");}
  else if(mode==="mfa"){const token=await verifyMfa(factor,code);setCode("");await onAuthenticated(token);}
  else{const session=await signInPerformance(email,password);if(session.factorId){setFactor(session.factorId);setMode("mfa");}else await onAuthenticated(session.accessToken);}
  setPassword("");
 }catch(e){setError(e.message);}finally{setBusy(false);}}
 function change(next){setMode(next);setPassword("");setCode("");setError("");setNotice("");}
 return <section className="perf-panel perf-auth">
  <h2>{{login:"Verified account sign in",signup:"Create verified account",reset:"Reset password",recovery:"Choose a new password",mfa:"Authenticator verification"}[mode]}</h2><p className="muted">{owner?"Use your authorized platform owner account and verified authenticator.":dealer?"Verify your account before requesting dealership administrator access.":"Use your verified dealership invitation email for Academy and Performance."}</p>
  {!performanceConfigured?<div className="notice-banner">Verified sign-in is not connected in this build. Demo workspace is available.</div>:<form className="perf-form" onSubmit={submit}>
   {["login","signup","reset"].includes(mode)&&<label>Email<input type="email" autoComplete="email" value={email} required onChange={e=>setEmail(e.target.value)}/></label>}
   {["login","signup","recovery"].includes(mode)&&<label>Password<input type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?undefined:12} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
   {mode==="mfa"&&<label>Six-digit authenticator code<input inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" value={code} onChange={e=>setCode(e.target.value)}/></label>}
   <button className="btn btn-primary" disabled={busy}>{{login:"Sign in",signup:"Create account",reset:"Send reset link",recovery:"Update password",mfa:"Verify and sign in"}[mode]}</button>
  </form>}
  {notice&&<p role="status" className="notice-banner">{notice}</p>}{error&&<p role="alert" className="perf-error">{error}</p>}
  {performanceConfigured&&mode==="login"&&<>{!owner&&<button className="btn btn-secondary" onClick={()=>change("signup")}>{dealer?"Create dealer account":"Invited? Create account"}</button>}<button className="link-btn" onClick={()=>change("reset")}>Forgot password?</button></>}
  {performanceConfigured&&mode!=="login"&&<button className="link-btn" onClick={async()=>{if(authClient&&mode==="mfa")await signOutPerformance();change("login");}}>Back to sign in</button>}
  <button className="btn btn-secondary" onClick={onDemo}>{owner?"Explore owner demo":dealer?"Try signup demo":"Explore Demo Workspace"}</button>
 </section>;
}
