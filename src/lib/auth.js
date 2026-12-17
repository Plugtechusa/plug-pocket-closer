// Offline Academy demo only. Commercial account identity is supplied by
// verified Supabase Auth on the secure dealership workspace, never localStorage.
import { readJSON, writeJSON, removeKey } from "./storage";
const USERS_KEY="ppc_users",SESSION_KEY="ppc_session";
export const DEMO_EMAIL="demo@plugpocketcloser.com";
export const DEMO_PASSWORD="PLUGdemo2026"; // public demo label; not a real credential
export function getSessionEmail(){
  // Remove old local-only plaintext credentials. Preserve demo progress.
  removeKey(USERS_KEY);
  const session=readJSON(SESSION_KEY,null);
  if(session?.email===DEMO_EMAIL)return DEMO_EMAIL;
  if(session)removeKey(SESSION_KEY);
  return null;
}
export function logOut(){removeKey(SESSION_KEY);}
export function signUp(){return {ok:false,error:"Use verified dealership sign-in to create a real account."};}
export function logIn(){return {ok:false,error:"Use verified dealership sign-in or Try Demo."};}
export function getUser(email){return email===DEMO_EMAIL?{name:"Demo User",email:DEMO_EMAIL}:null;}
export function startDemoSession(){removeKey(USERS_KEY);writeJSON(SESSION_KEY,{email:DEMO_EMAIL});return DEMO_EMAIL;}
