import pg from "../performance/node_modules/pg/lib/index.js";
import {provisionPilot} from "./provision.mjs";
if(!process.env.DATABASE_URL)throw Error("DATABASE_URL required.");
const [adminId,adminName,name]=process.argv.slice(2);
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
try{console.log(await provisionPilot(pool,{adminId,adminName,name}));}finally{await pool.end();}
