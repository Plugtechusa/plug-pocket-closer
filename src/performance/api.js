// Dedicated verified dealership sign-in; existing local Academy demo is never
// used as an authoritative identity for these calls. Access token stays in memory.
const url=process.env.REACT_APP_PERFORMANCE_API_URL||"";
const authUrl=(process.env.REACT_APP_SUPABASE_URL||"").replace(/\/$/,"");
const publicKey=process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY||"";
export const performanceConfigured=Boolean(url&&authUrl&&publicKey);
async function requestJson(endpoint,options){
  const response=await fetch(endpoint,{...options,signal:AbortSignal.timeout(35000)});
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data){const error=new Error(data?.error||data?.msg||data?.message||"The service is temporarily unavailable.");error.status=response.status;throw error;}
  return data;
}
export async function signInPerformance(email,password){
  if(!performanceConfigured)throw Error("Verified dealership sign-in is not configured.");
  const data=await requestJson(authUrl+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:publicKey,"content-type":"application/json"},body:JSON.stringify({email,password})});
  if(!data.access_token)throw Error("Sign-in did not create a verified session.");
  return {accessToken:data.access_token};
}
export async function registerPerformance(email,password){
  if(!performanceConfigured)throw Error("Verified dealership sign-up is not configured.");
  await requestJson(authUrl+"/auth/v1/signup",{method:"POST",headers:{apikey:publicKey,"content-type":"application/json"},body:JSON.stringify({email,password})});
  return "Check your email for verification, then sign in. You will need a valid dealership invitation.";
}
export async function performanceRequest(token,action,data={}){
  if(!token)throw Error("Sign in to your verified dealership account.");
  return requestJson(url.replace(/\/$/,"")+"/api/performance",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({action,...data})});
}
export async function coachRequest(token,locationId,data){
  if(!token)throw Error("Sign in to your verified dealership account.");
  return requestJson(url.replace(/\/$/,"")+"/api/performance/coach",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({locationId,...data})});
}
