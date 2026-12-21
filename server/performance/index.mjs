import http from "node:http";
import {readFile} from "node:fs/promises";
import pg from "pg";
import Stripe from "stripe";
import {createBillingService,billingLocations,billingStatus,readPriceIds} from "../commercial/billing.mjs";
import {CheckoutError} from "../checkout.mjs";
import {platformOwnerCommand} from "../commercial/platform-owner.mjs";
import {dealerSignupCommand} from "../commercial/dealer-signup.mjs";
import {academyCommand} from "../commercial/academy.mjs";
import {authenticate,HttpError,uuid} from "./coach.mjs";
import {PerformanceError} from "../../src/performance/domain.js";
import {listLocations,viewWorkspace,mutateWorkspace,redeemInvite,rateLimit,one} from "./store.mjs";
import {createTrainingToolService} from "./training-tools.mjs";
import {createAiService} from "./ai-service.mjs";
const env=process.env;
if(env.PERFORMANCE_ENABLED!=="true")throw Error("Performance backend disabled. Enable only in authorized staging.");
for(const k of ["DATABASE_URL","SUPABASE_URL","SUPABASE_PUBLISHABLE_KEY","ALLOWED_ORIGIN"])if(!env[k])throw Error("Missing "+k);
const authUrl=new URL(env.SUPABASE_URL),origin=new URL(env.ALLOWED_ORIGIN);
if(authUrl.protocol!=="https:"||origin.origin!==env.ALLOWED_ORIGIN||(!["localhost","127.0.0.1"].includes(origin.hostname)&&origin.protocol!=="https:"))throw Error("Invalid auth URL or app origin.");
const pool=new pg.Pool({connectionString:env.DATABASE_URL,max:10,connectionTimeoutMillis:5000,statement_timeout:5000});
const enabled=env.PERFORMANCE_AI_ENABLED==="true";
const catalog=enabled?new Map(JSON.parse(await readFile(new URL("./curriculum.json",import.meta.url),"utf8")).map(s=>[s.id,s])):new Map();
if(enabled&&(!env.OPENAI_API_KEY||catalog.size!==18))throw Error("Missing AI configuration or curriculum.");
const billingEnabled=env.TEST_BILLING_ENABLED==="true";
if(billingEnabled&&(! /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY||"")||!env.STRIPE_WEBHOOK_SECRET))throw Error("Test Stripe credentials required.");
const stripe=billingEnabled?new Stripe(env.STRIPE_SECRET_KEY,{timeout:12000,maxNetworkRetries:0}):null;
const billing=createBillingService({pool,stripe,enabled:billingEnabled,priceIds:readPriceIds(env),origin:env.ALLOWED_ORIGIN,webhookSecret:env.STRIPE_WEBHOOK_SECRET});
const ai=createAiService({pool,catalog,key:env.OPENAI_API_KEY,budgetMicro:Number(env.MONTHLY_BUDGET_MICRO||100000000),enabled});
const trainingTools=createTrainingToolService({pool,key:env.OPENAI_API_KEY,budgetMicro:Number(env.MONTHLY_BUDGET_MICRO||100000000),enabled});
function json(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(data));}
async function rawBody(req,limit=16384){let n=0;const parts=[];for await(const part of req){n+=part.length;if(n>limit)throw new PerformanceError("Request too large.",413);parts.push(part);}return Buffer.concat(parts);}
async function readBody(req){
  if(!req.headers["content-type"]?.startsWith("application/json"))throw new PerformanceError("JSON required.",415);
  const raw=await rawBody(req);
  try{return JSON.parse(raw.toString("utf8"));}catch{throw new PerformanceError("Invalid JSON.",400);}
}
const server=http.createServer(async(req,res)=>{
  try{
    if(req.url==="/health"&&req.method==="GET")return json(res,200,{ok:true});
    if(req.url==="/api/billing/webhook"){
      if(req.method!=="POST")return json(res,405,{error:"Method not allowed."});
      return json(res,200,await billing.webhook(await rawBody(req,524288),req.headers["stripe-signature"]));
    }
    if(req.headers.origin&&req.headers.origin!==env.ALLOWED_ORIGIN)return json(res,403,{error:"Origin not allowed."});
    res.setHeader("Access-Control-Allow-Origin",env.ALLOWED_ORIGIN);res.setHeader("Vary","Origin");res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");res.setHeader("Access-Control-Allow-Headers","Authorization, Content-Type");
    if(!["/api/performance","/api/performance/coach","/api/performance/tools","/api/billing","/api/academy","/api/dealer/signup","/api/platform/owner"].includes(req.url))return json(res,404,{error:"Not found."});
    if(req.method==="OPTIONS"){res.writeHead(204);return res.end();}
    if(req.method!=="POST")return json(res,405,{error:"Method not allowed."});
    const body=await readBody(req);if(!body||typeof body!=="object"||Array.isArray(body))throw new PerformanceError("Invalid request.",400);
    const user=await authenticate(req.headers.authorization,{url:env.SUPABASE_URL,publicKey:env.SUPABASE_PUBLISHABLE_KEY});
    await rateLimit(pool,user.id);
    // List locations is allowed before MFA so a manager can reach account
    // security. Sensitive admin/manager workspace and billing endpoints can
    // be set to require an AAL2 session in staging and production.
    if(env.REQUIRE_MANAGER_MFA==="true"&&user.aal!=="aal2"){
      const manager=uuid(body.locationId)&&await one(pool,"SELECT 1 FROM dealership.members WHERE location_id=$1 AND user_id=$2 AND role='manager' AND active",[body.locationId,user.id]);
      if((req.url==="/api/billing"&&body.action!=="locations")||(req.url==="/api/academy"&&["manager","invite","revokeInvite","graduate","activatePerformance"].includes(body.action))||(req.url==="/api/performance"&&manager&&["view","command"].includes(body.action))||(req.url==="/api/performance/tools"&&manager))throw new HttpError(403,"Verify an authenticator in Account Security to use dealership management.");
    }
    if(req.url==="/api/platform/owner")return json(res,200,await platformOwnerCommand(pool,user,body,{aiEnabled:enabled,billingEnabled,monthlyBudgetMicro:Number(env.MONTHLY_BUDGET_MICRO||100000000)}));
    if(req.url==="/api/dealer/signup")return json(res,200,await dealerSignupCommand(pool,user,body));
    if(req.url==="/api/academy")return json(res,200,await academyCommand(pool,user,body));
    if(req.url==="/api/billing"){
      switch(body.action){
       case "locations":return json(res,200,{locations:await billingLocations(pool,user.id),enabled:billing.enabled});
       case "status":return json(res,200,await billingStatus(pool,user.id,body.locationId));
       case "checkout":{const {action,...request}=body;return json(res,200,await billing.checkout(user,request));}
       case "portal":return json(res,200,await billing.portal(user,body.locationId));
       default:throw new CheckoutError(400,"Unknown billing action.");
      }
    }
    if(req.url.endsWith("/tools")){const {locationId,...raw}=body;return json(res,200,await trainingTools(user.id,locationId,raw));}
    if(req.url.endsWith("/coach")){const {locationId,...raw}=body;return json(res,200,await ai(user.id,locationId,raw));}
    switch(body.action){
      case "locations":return json(res,200,{locations:await listLocations(pool,user.id)});
      case "view":return json(res,200,{view:await viewWorkspace(pool,user.id,body.locationId)});
      case "command":return json(res,200,await mutateWorkspace(pool,user.id,body.locationId,body.command));
      case "redeem":return json(res,200,await redeemInvite(pool,user,body.code));
      default:throw new PerformanceError("Unknown action.",400);
    }
  }catch(e){
    if(!res.headersSent)json(res,e instanceof PerformanceError||e instanceof HttpError||e instanceof CheckoutError?e.status:500,{error:e instanceof PerformanceError||e instanceof HttpError||e instanceof CheckoutError?e.message:"Service unavailable."});
    else res.end();
    if(!(e instanceof PerformanceError||e instanceof HttpError||e instanceof CheckoutError))console.error("Performance request failed"); // no tokens, prompts, or employee data
  }
});
server.requestTimeout=40000;server.headersTimeout=10000;
server.listen(Number(env.PORT||8787),"0.0.0.0",()=>console.log("Performance API ready"));
