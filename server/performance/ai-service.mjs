import {randomUUID} from "node:crypto";
import {PerformanceError,actorFor,approvedGrounding,recordRoleplay} from "../../src/performance/domain.js";
import {HttpError,MAX_TURNS,RESERVE_MICRO,validateRequest,requestHash,makePayload,callModel,validateCustomer,validateGrade,uuid} from "./coach.mjs";
import {transaction,lockLocation,loadCoachWorkspace,saveWorkspace,one,nowIso} from "./store.mjs";
const fail=(message,status)=>{throw new PerformanceError(message,status);};
const day="date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'";
const month="date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'";
const turns=m=>m.filter(x=>x.role==="salesperson").length;
const publicState=s=>({sessionId:s.id,moduleId:s.module_id,messages:s.messages,status:s.status,outcome:s.outcome,report:s.report,
  remainingTurns:Math.max(0,MAX_TURNS-turns(s.messages)),canGrade:turns(s.messages)>=1});
async function budgetLock(c){await c.query("SELECT pg_advisory_xact_lock(71284399)");}
export function createAiService({pool,catalog,key,budgetMicro=100000000,enabled=false,modelCall=callModel}){
  if(!Number.isSafeInteger(budgetMicro)||budgetMicro<RESERVE_MICRO)throw Error("Invalid AI budget.");
  async function claim(userId,locationId,b){
    return transaction(pool,async c=>{
      await budgetLock(c);await lockLocation(c,locationId);
      const {workspace,performance}=await loadCoachWorkspace(c,locationId,userId),a=actorFor(workspace,userId);
      if(a.role!=="rep")fail("Salesperson practice requires a licensed salesperson seat.",403);
      const hash=requestHash({locationId,...b});
      const prior=await one(c,"SELECT * FROM performance.ai_requests WHERE user_id=$1 AND id=$2",[userId,b.requestId]);
      if(prior){
        if(prior.request_hash!==hash||prior.location_id!==locationId)fail("Request ID already used.",409);
        if(prior.status==="done"&&prior.response){const old=await one(c,"SELECT context FROM performance.ai_sessions WHERE id=$1",[prior.session_id]);if(!old||(!performance&&old.context.access!=="academy"))fail("Session unavailable.",403);return {cached:prior.response};}
        if(prior.status==="pending"&&Date.now()-new Date(prior.created_at).getTime()<120000)fail("Request in progress. Retry the same request shortly.",409);
        fail("Request expired or failed. Start a new request.",409);
      }
      const u=await one(c,`SELECT count(*) FILTER(WHERE user_id=$1 AND created_at>=now()-interval '1 minute')::int AS minute,
        count(*) FILTER(WHERE user_id=$1 AND created_at>=${day})::int AS daily,
        count(*) FILTER(WHERE user_id=$1 AND action='start' AND created_at>=${day})::int AS daily_starts,
        count(*) FILTER(WHERE user_id=$1 AND action='start' AND created_at>=${month})::int AS monthly_starts,
        count(*) FILTER(WHERE user_id=$1 AND status='pending' AND created_at>=now()-interval '2 minutes')::int AS inflight,
        coalesce(sum(cost_micro) FILTER(WHERE created_at>=${month}),0)::bigint AS cost
        FROM performance.ai_requests WHERE created_at>=LEAST(${month},now()-interval '2 minutes')`,[userId]);
      if(u.minute>=6||u.daily>=36||u.inflight>=1||(b.action==="start"&&(u.daily_starts>=3||u.monthly_starts>=30)))fail("Practice limit reached. Try again later.",429);
      if(Number(u.cost)+RESERVE_MICRO>budgetMicro)fail("Monthly AI budget reached. Knowledge checks remain available.",429);
      let s;
      if(b.action==="start"){
        const scenario=catalog.get(b.moduleId);if(!scenario)fail("Unknown roleplay scenario.",400);
        if(!performance&&(b.segment!=="universal"||b.taskId))fail("Academy practice uses universal scenarios; dealership-assigned practice requires Performance.",403);
        if(b.segment!=="universal"&&b.segment!=="manufacturer"&&!workspace.profile.segments.includes(b.segment))fail("Training context is not configured.",403);
        if(b.segment==="manufacturer"&&(!workspace.profile.segments.includes("new")||!workspace.profile.makes.includes(b.make)))fail("Manufacturer is not configured.",403);
        if(b.taskId){const t=workspace.tasks.find(t=>t.id===b.taskId&&!t.archived&&t.type==="Roleplay"&&t.moduleId===b.moduleId&&(t.segment||"universal")===b.segment&&(t.make||"")===b.make&&t.assignees.includes(userId));if(!t)fail("Assignment unavailable.",403);}
        // Only approved scripts for this user's team and segment, never hidden
        // drafts or other dealerships. The prompt treats these as untrusted data.
        const context={access:performance?"performance":"academy",segment:b.segment,make:b.segment==="manufacturer"?b.make:"",
          salesProcess:performance?workspace.profile.process.slice(0,500):"",guidelines:performance?workspace.profile.guidelines.slice(0,500):"",
          playbook:(performance?approvedGrounding(workspace,userId,b.segment,b.make):[]).map(p=>({...p,body:p.body.slice(0,650)}))};
        s={id:randomUUID(),user_id:userId,location_id:locationId,module_id:b.moduleId,task_id:b.taskId,difficulty:b.difficulty,scenario,context,messages:[],status:"open",outcome:"ongoing",report:null};
        await c.query("INSERT INTO performance.ai_sessions(id,user_id,location_id,module_id,task_id,difficulty,scenario,context,status) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,'open')",
          [s.id,userId,locationId,s.module_id,s.task_id,s.difficulty,JSON.stringify(scenario),JSON.stringify(context)]);
      }else{
        s=await one(c,"SELECT * FROM performance.ai_sessions WHERE id=$1 AND user_id=$2 AND location_id=$3 AND expires_at>now()",[b.sessionId,userId,locationId]);
        if(!s||(!performance&&s.context.access!=="academy"))fail("Session unavailable.",404);
        if(s.status!=="open")fail("Conversation ended.",409);
        if(s.pending&&new Date(s.pending_until)>new Date())fail("Wait for the previous response.",409);
        if(s.pending)await c.query("UPDATE performance.ai_requests SET status='failed' WHERE id=$1 AND user_id=$2 AND status='pending'",[s.pending,userId]);
        if(b.action==="turn"&&(s.outcome!=="ongoing"||turns(s.messages)>=MAX_TURNS))fail("Conversation ended; request coaching.",409);
        if(b.action==="grade"&&turns(s.messages)===0)fail("Send a response before grading.",400);
      }
      const messages=b.action==="turn"?[...s.messages,{role:"salesperson",text:b.message}]:s.messages;
      const payload=makePayload({scenario:s.scenario,difficulty:s.difficulty,messages,action:b.action,context:s.context});
      await c.query("UPDATE performance.ai_sessions SET pending=$1,pending_until=now()+interval '2 minutes' WHERE id=$2",[b.requestId,s.id]);
      await c.query("INSERT INTO performance.ai_requests(user_id,id,location_id,session_id,action,request_hash,status,cost_micro) VALUES($1,$2,$3,$4,$5,$6,'pending',$7)",[userId,b.requestId,locationId,s.id,b.action,hash,RESERVE_MICRO]);
      return {s,messages,payload};
    });
  }
  return async function ai(userId,locationId,raw){
    if(!enabled||!key)fail("Live AI is not enabled in this environment.",503);
    if(!uuid(locationId))fail("Invalid location.",400);
    const b=validateRequest(raw),work=await claim(userId,locationId,b);
    if(work.cached)return work.cached;
    const {s,messages,payload}=work;let result;
    try{
      result=await modelCall(payload,{key});
      const next={...s,messages};
      if(b.action==="grade"){next.report=validateGrade(result.value,s.scenario,messages);next.status="scored";}
      else {const customer=validateCustomer(result.value);next.messages=[...messages,{role:"customer",text:customer.reply}];next.outcome=customer.outcome;if(next.outcome==="ongoing"&&turns(next.messages)>=MAX_TURNS)next.outcome="turn_limit";}
      return await transaction(pool,async c=>{
        await budgetLock(c);await lockLocation(c,locationId);
        const {workspace,performance}=await loadCoachWorkspace(c,locationId,userId);
        if(!performance&&s.context.access!=="academy")fail("Session unavailable.",403);
        const updated=await c.query("UPDATE performance.ai_sessions SET messages=$1::jsonb,outcome=$2,status=$3,report=$4::jsonb,pending=NULL,pending_until=NULL WHERE id=$5 AND user_id=$6 AND location_id=$7 AND pending=$8 AND pending_until>now()",
          [JSON.stringify(next.messages),next.outcome,next.status,next.report?JSON.stringify(next.report):null,s.id,userId,locationId,b.requestId]);
        if(updated.rowCount!==1)fail("AI request expired.",409);
        if(next.report){
          const task=s.task_id&&workspace.tasks.find(t=>t.id===s.task_id&&!t.archived&&t.type==="Roleplay"&&t.moduleId===s.module_id&&t.assignees.includes(userId));
          // Retain compact rubric feedback; do not persist full transcript/quotes in long-term workspace score history.
          const compact={moduleId:s.module_id,access:s.context.access||"performance",criteria:next.report.criteria.map(({evidence,...c})=>c),nextLine:next.report.nextLine,practiceFocus:next.report.practiceFocus};
          await saveWorkspace(c,recordRoleplay(workspace,userId,{id:s.id,moduleId:s.module_id,taskId:task?.id||null,score:next.report.score,summary:next.report.summary,details:compact},nowIso()));
        }
        const response=publicState(next);
        await c.query("UPDATE performance.ai_requests SET status='done',response=$1::jsonb,cost_micro=$2,actual_input=$3,actual_output=$4 WHERE user_id=$5 AND id=$6",
          [JSON.stringify(response),result.cost,result.input,result.output,userId,b.requestId]);
        return response;
      });
    }catch(e){
      // Ambiguous/failed calls keep their reservation. No automatic provider retry.
      await transaction(pool,async c=>{
        await budgetLock(c);
        await c.query("UPDATE performance.ai_requests SET status='failed',cost_micro=GREATEST(cost_micro,$3) WHERE user_id=$1 AND id=$2 AND status='pending'",[userId,b.requestId,result?.cost||RESERVE_MICRO]);
        await c.query("UPDATE performance.ai_sessions SET pending=NULL,pending_until=NULL,status=CASE WHEN $4='start' THEN 'expired' ELSE status END WHERE id=$1 AND user_id=$2 AND pending=$3",[s.id,userId,b.requestId,b.action]);
      }).catch(()=>{});
      if(e instanceof HttpError||e instanceof PerformanceError)throw e;
      fail("AI could not return a valid response. Try again or use knowledge practice.",502);
    }
  };
}
