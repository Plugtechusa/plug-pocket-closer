// Staging operator only. Verify admin identity in Supabase and license in your
// billing system first; does not create a license or provider charge.
import pg from "pg";
import {provisionWorkspace} from "./store.mjs";
const [locationId,adminId,adminName,name]=process.argv.slice(2);
if(!process.env.DATABASE_URL)throw Error("DATABASE_URL required.");
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000,statement_timeout:5000});
try{await provisionWorkspace(pool,{locationId,adminId,adminName,name});console.log("Performance workspace initialized.");}finally{await pool.end();}
