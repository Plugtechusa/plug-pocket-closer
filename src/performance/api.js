// Verified commercial account. Supabase SDK uses in-memory session storage;
// no real credentials, access/refresh tokens or entitlement state in localStorage.
import {createClient} from "@supabase/supabase-js";
const url=(process.env.REACT_APP_PERFORMANCE_API_URL||"").replace(/\/$/,"");
const authUrl=(process.env.REACT_APP_SUPABASE_URL||"").replace(/\/$/,"");
const publicKey=process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY||"";
export const performanceConfigured=Boolean(url&&authUrl&&publicKey);
const memory=new Map();
const storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>{memory.set(k,v)},removeItem:k=>{memory.delete(k)}};
export const authClient=performanceConfigured?createClient(authUrl,publicKey,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit"}}):null;
const checked=(res)=>{if(res.error)throw Error(res.error.message||"Authentication failed.");return res.data;};
const redirect=(mode="1")=>window.location.origin+"/?verified="+mode;
async function requestJson(endpoint,options){
 const response=await fetch(endpoint,{...options,signal:AbortSignal.timeout(35000)});
 const data=await response.json().catch(()=>null);
 if(!response.ok||!data){const error=new Error(data?.error||data?.msg||data?.message||"The service is temporarily unavailable.");error.status=response.status;throw error;}
 return data;
}
export async function authSession(){
 if(!authClient)return null;
 return checked(await authClient.auth.getSession()).session;
}
export async function signInPerformance(email,password){
 if(!authClient)throw Error("Verified sign-in is not configured.");
 const data=checked(await authClient.auth.signInWithPassword({email,password}));
 if(!data.session?.access_token||!data.user?.email_confirmed_at)throw Error("Verify your email before signing in.");
 const assurance=checked(await authClient.auth.mfa.getAuthenticatorAssuranceLevel());
 if(assurance.nextLevel==="aal2"&&assurance.currentLevel!=="aal2"){
  const factors=checked(await authClient.auth.mfa.listFactors()),factor=factors.totp.find(f=>f.status==="verified");
  if(!factor)throw Error("Authenticator verification is required. Contact support.");
  return {factorId:factor.id};
 }
 return {accessToken:data.session.access_token};
}
export async function registerPerformance(email,password,registrationMode="1"){
 if(!authClient)throw Error("Verified sign-up is not configured.");
 checked(await authClient.auth.signUp({email,password,options:{emailRedirectTo:redirect(registrationMode)}}));
 return registrationMode==="dealer"?"Check your email to verify your account, then return to dealership registration and sign in.":"Check your email for verification, then sign in with your invitation.";
}
export async function sendPasswordReset(email){
 if(!authClient)throw Error("Verified sign-in is not configured.");
 checked(await authClient.auth.resetPasswordForEmail(email,{redirectTo:redirect("recovery")}));
 return "If this account exists, check your email for a reset link.";
}
export async function finishPasswordReset(password){
 if(!authClient||!await authSession())throw Error("Password reset link expired. Request a new one.");
 checked(await authClient.auth.updateUser({password}));await signOutPerformance();
}
export async function signOutPerformance(){if(authClient)await authClient.auth.signOut({scope:"local"});memory.clear();}
export async function verifyMfa(factorId,code){
 if(!/^\d{6}$/.test(code))throw Error("Enter the six-digit authenticator code.");
 checked(await authClient.auth.mfa.challengeAndVerify({factorId,code}));
 const session=await authSession();if(!session)throw Error("MFA session expired.");return session.access_token;
}
export async function getMfa(){return checked(await authClient.auth.mfa.getAuthenticatorAssuranceLevel());}
export async function enrollMfa(){return checked(await authClient.auth.mfa.enroll({factorType:"totp",friendlyName:"Pocket Closer"}));}
async function secured(endpoint,token,data){
 if(!token||!authClient)throw Error("Sign in to your verified account.");
 const session=await authSession();
 if(!session?.access_token)throw Error("Session expired. Sign in again.");
 return requestJson(url+endpoint,{method:"POST",headers:{authorization:"Bearer "+session.access_token,"content-type":"application/json"},body:JSON.stringify(data)});
}
export const performanceRequest=(token,action,data={})=>secured("/api/performance",token,{action,...data});
export const coachRequest=(token,locationId,data)=>secured("/api/performance/coach",token,{locationId,...data});
export const billingRequest=(token,action,data={})=>secured("/api/billing",token,{action,...data});
export const academyRequest=(token,action,data={})=>secured("/api/academy",token,{action,...data});
export const trainingToolRequest=(token,locationId,data)=>secured("/api/performance/tools",token,{locationId,...data});

export const dealerSignupRequest=(token,action,data={})=>secured("/api/dealer/signup",token,{action,...data});

export const platformOwnerRequest=(token,action,data={})=>secured("/api/platform/owner",token,{action,...data});
