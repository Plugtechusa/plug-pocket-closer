// Run with an operator-only database connection, never the app runtime login.
import pg from "../performance/node_modules/pg/lib/index.js";
import {reviewDealerApplication} from "./dealer-signup.mjs";
if(!process.env.DATABASE_URL)throw Error("Operator DATABASE_URL required.");
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
try{
 const [decision,applicationId,verifiedEmail,reviewNote]=process.argv.slice(2);
 if(decision==="list"){
  const {rows}=await pool.query("SELECT id,email,status,created_at,details FROM commercial.dealer_applications WHERE status='pending' ORDER BY created_at LIMIT 100");
  console.log(JSON.stringify(rows,null,2));
 }else console.log(await reviewDealerApplication(pool,{decision,applicationId,verifiedEmail,reviewNote}));
}finally{await pool.end();}
