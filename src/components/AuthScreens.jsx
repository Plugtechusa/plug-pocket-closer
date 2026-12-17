import React from "react";
import {useSession} from "../context/SessionContext";
export default function AuthScreens({onVerified}){
 const {startDemo}=useSession();
 return <div className="auth-screen"><div className="auth-card">
  <h2>Welcome to Pocket Closer</h2><p className="muted">Sign in with a verified account for dealership access, or explore the fictional training demo.</p>
  <button className="btn btn-primary" onClick={onVerified}>Verified Account Sign In / Register</button>
  <div className="auth-divider">or</div><button className="btn btn-secondary" onClick={startDemo}>Try Demo</button>
  <p className="auth-disclaimer">Demo changes stay in this browser and do not create a real account, paid enrollment or certificate.</p>
 </div></div>;
}
