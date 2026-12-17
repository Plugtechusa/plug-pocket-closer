import http from "node:http";
import {readFile} from "node:fs/promises";
import pg from "pg";
import {authenticate,HttpError} from "./coach.mjs";
import {PerformanceError} from "../../src/performance/domain.js";
import {listLocations,viewWorkspace,mutateWorkspace,redeemInvite,rateLimit} from "./store.mjs";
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
const ai=createAiService({pool,catalog,key:env.OPENAI_API_KEY,budgetMicro:Number(env.MONTHLY_BUDGET_MICRO||100000000),enabled});
function json(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(data));}
async function readBody(req){
  if(!req.headers["content-type"]?.startsWith("application/json"))throw new PerformanceError("JSON required.",415);
  let n=0;const parts=[];for await(const part of req){n+=part.length;if(n>16384)throw new PerformanceError("Request too large.",413);parts.push(part);}
  try{return JSON.parse(Buffer.concat(parts).toString("utf8"));}catch{throw new PerformanceError("Invalid JSON.",400);}
}
const server=http.createServer(async(req,res)=>{
  try{
    if(req.headers.origin&&req.headers.origin!==env.ALLOWED_ORIGIN)return json(res,403,{error:"Origin not allowed."});
    res.setHeader("Access-Control-Allow-Origin",env.ALLOWED_ORIGIN);res.setHeader("Vary","Origin");res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");res.setHeader("Access-Control-Allow-Headers","Authorization, Content-Type");
    if(!["/api/performance","/api/performance/coach"].includes(req.url))return json(res,404,{error:"Not found."});
    if(req.method==="OPTIONS"){res.writeHead(204);return res.end();}
    if(req.method!=="POST")return json(res,405,{error:"Method not allowed."});
    const body=await readBody(req);if(!body||typeof body!=="object"||Array.isArray(body))throw new PerformanceError("Invalid request.",400);
    const user=await authenticate(req.headers.authorization,{url:env.SUPABASE_URL,publicKey:env.SUPABASE_PUBLISHABLE_KEY});
    await rateLimit(pool,user.id);
    if(req.url.endsWith("/coach")){const {locationId,...raw}=body;return json(res,200,await ai(user.id,locationId,raw));}
    switch(body.action){
      case "locations":return json(res,200,{locations:await listLocations(pool,user.id)});
      case "view":return json(res,200,{view:await viewWorkspace(pool,user.id,body.locationId)});
      case "command":return json(res,200,await mutateWorkspace(pool,user.id,body.locationId,body.command));
      case "redeem":return json(res,200,await redeemInvite(pool,user,body.code));
      default:throw new PerformanceError("Unknown action.",400);
    }
  }catch(e){
    if(!res.headersSent)json(res,e instanceof PerformanceError||e instanceof HttpError?e.status:500,{error:e instanceof PerformanceError||e instanceof HttpError?e.message:"Service unavailable."});
    else res.end();
    if(!(e instanceof PerformanceError||e instanceof HttpError))console.error("Performance request failed"); // no tokens, prompts, or employee data
  }
});
server.requestTimeout=40000;server.headersTimeout=10000;
server.listen(Number(env.PORT||8787),"0.0.0.0",()=>console.log("Performance API ready"));
