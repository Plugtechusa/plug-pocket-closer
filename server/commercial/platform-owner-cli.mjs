// Database operator only. Never use the restricted runtime login for this CLI.
import pg from "../performance/node_modules/pg/lib/index.js";
import {reviewDealerApplication} from "./dealer-signup.mjs";
import {uuid} from "../performance/coach.mjs";
if(!process.env.DATABASE_URL)throw Error("Operator DATABASE_URL required.");
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
try{
 const [action,id,email,note]=process.argv.slice(2);
 if(action==="authorize"){
  if(!uuid(id)||!email)throw Error("Explicit verified account UUID and email required.");
  const {rowCount}=await pool.query("INSERT INTO platform.owners(user_id) SELECT id FROM auth.users WHERE id=$1 AND lower(email)=lower($2) AND email_confirmed_at IS NOT NULL AND NOT is_anonymous ON CONFLICT(user_id) DO UPDATE SET active=true",[id,email]);
  if(rowCount!==1)throw Error("Verified account identity did not match.");
  console.log("Owner access authorized. MFA is required.");
 }else if(action==="revoke"){
  if(!uuid(id))throw Error("Valid UUID required.");
  await pool.query("UPDATE platform.owners SET active=false WHERE user_id=$1",[id]);console.log("Owner access revoked.");
 }else if(action==="reviews"){
  const {rows}=await pool.query("SELECT p.id,p.target_id,p.details,p.created_at FROM platform.actions p JOIN commercial.dealer_applications a ON a.id=p.target_id JOIN platform.owners o ON o.user_id=p.actor_id AND o.active WHERE p.kind='review' AND a.status='pending' ORDER BY p.created_at LIMIT 100");console.log(JSON.stringify(rows,null,2));
 }else if(action==="process-review"){
  if(!uuid(id)||!email||!note||note.trim().length<10)throw Error("Queue UUID, verified email and independent operator verification note required.");
  const {rows}=await pool.query("SELECT p.target_id,p.details FROM platform.actions p JOIN platform.owners o ON o.user_id=p.actor_id AND o.active WHERE p.id=$1 AND p.kind='review'",[id]);
  if(!rows[0]||rows[0].details.verifiedEmail!==email.trim().toLowerCase())throw Error("Review request or email unavailable.");
  console.log(await reviewDealerApplication(pool,{applicationId:rows[0].target_id,decision:rows[0].details.decision,verifiedEmail:email,reviewNote:note}));
 }else throw Error("Use authorize, revoke, reviews, or process-review.");
}finally{await pool.end();}
