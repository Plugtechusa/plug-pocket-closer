import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "../server/performance/node_modules/@electric-sql/pglite/dist/index.js";
import {newDealerForm,registrationQuote,validateDealerRegistration} from "../src/data/dealerSignup.js";
import {dealerSignupCommand,reviewDealerApplication} from "../server/commercial/dealer-signup.mjs";
const example=()=>({...newDealerForm(true),acceptAuthority:true});
test("approved signup pricing and independent product choices",()=>{
 const f=example();assert.equal(registrationQuote(f).initialCents,238900);assert.equal(registrationQuote(f).monthlyCents,39900);
 assert.equal(registrationQuote({...f,product:"academy"}).initialCents,299000);
 assert.equal(registrationQuote({...f,product:"performance"}).initialCents,39900);
 assert.equal(validateDealerRegistration({...f,product:"academy"}).tierId,null);
 assert.equal(validateDealerRegistration({...f,product:"performance"}).enrollments,0);
});
test("registration fields, department selection and authorization validated",()=>{
 const f=example();
 for(const patch of [{acceptAuthority:false},{email:"bad"},{name:" "},{website:"javascript:alert(1)"},{segments:[]},{makes:[]},{enrollments:501},{tierId:"free"},{roles:{...f.roles,salesStaff:-1}},{role:"admin"}])assert.throws(()=>validateDealerRegistration({...f,...patch}));
 assert.throws(()=>validateDealerRegistration({...f,segments:["used"]}),/New Car Manager/);
 assert.equal(validateDealerRegistration({...f,segments:["used"],roles:{...f.roles,newManager:0}}).makes.length,0);
});
test("verified application isolated by identity; operator review grants no paid benefits",async()=>{
 const db=new PGlite(),conn={query:async(q,p=[])=>{const r=await db.query(q,p);return {...r,rowCount:r.affectedRows??r.rows.length}},release(){}},pool={query:conn.query,connect:async()=>conn};
 try{
  for(const n of ["dealership_entitlements.sql","performance/schema.sql","commercial/schema.sql"])await db.exec(await readFile(new URL("../server/"+n,import.meta.url),"utf8"));
  const gm={id:randomUUID(),email:"gm@example.test"},other={id:randomUUID(),email:"other@example.test"};
  const f=example(),submit=(u,registration=f)=>dealerSignupCommand(pool,u,{action:"submit",registration});
  await assert.rejects(submit(other),/verified account/);
  const {application:a}=await submit(gm);assert.equal(a.status,"pending");assert.equal(a.locationId,null);
  assert.equal((await submit(gm)).application.id,a.id);
  assert.equal((await dealerSignupCommand(pool,other,{action:"status"})).application,null);
  await assert.rejects(dealerSignupCommand(pool,gm,{action:"approve",applicationId:a.id}),/Invalid/);
  const review={applicationId:a.id,decision:"approve",verifiedEmail:gm.email,reviewNote:"Fictional test verification only"};
  await assert.rejects(reviewDealerApplication(pool,{...review,verifiedEmail:other.email}),/mismatch/);
  const result=await reviewDealerApplication(pool,review);assert.equal(result.status,"approved");
  const {rows}=await pool.query("SELECT state FROM performance.workspaces WHERE location_id=$1",[result.locationId]);
  assert.equal(rows[0].state.members[0].title,"GM");assert.deepEqual(rows[0].state.teams.map(t=>t.name).sort(),["BDC","New Car Sales","Used Car Sales"]);
  for(const table of ["academy_enrollments","performance_licenses"])assert.equal((await pool.query("SELECT * FROM dealership."+table+" WHERE location_id=$1",[result.locationId])).rows.length,0);
  assert.equal((await reviewDealerApplication(pool,review)).locationId,result.locationId);
  const {application:b}=await submit(other,{...f,email:other.email});
  await assert.rejects(reviewDealerApplication(pool,{...review,applicationId:b.id,verifiedEmail:other.email}),/matching location/);
  assert.equal((await reviewDealerApplication(pool,{...review,applicationId:b.id,verifiedEmail:other.email,decision:"reject"})).status,"rejected");
 }finally{await db.close();}
});
test("runtime can create pending applications but cannot review or read private notes",async()=>{
 const db=new PGlite();
 try{
  for(const n of ["dealership_entitlements.sql","performance/schema.sql","commercial/schema.sql"])await db.exec(await readFile(new URL("../server/"+n,import.meta.url),"utf8"));
  await db.exec("CREATE ROLE pocket_closer_runtime; CREATE ROLE anon; CREATE ROLE authenticated; GRANT USAGE ON SCHEMA commercial TO pocket_closer_runtime;");
  await db.exec(await readFile(new URL("../server/commercial/dealer_signup_upgrade.sql",import.meta.url),"utf8"));
  await db.exec("SET ROLE pocket_closer_runtime");
  const id=randomUUID(),userId=randomUUID();
  await db.query("INSERT INTO commercial.dealer_applications(id,user_id,email,details) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT(user_id) DO NOTHING",[id,userId,"test@example.test",JSON.stringify(example())]);
  assert.equal((await db.query("SELECT id,status FROM commercial.dealer_applications WHERE user_id=$1",[userId])).rows[0].status,"pending");
  await assert.rejects(db.query("UPDATE commercial.dealer_applications SET status='rejected',reviewed_at=now() WHERE id=$1",[id]),/permission denied/);
  await assert.rejects(db.query("SELECT review_note FROM commercial.dealer_applications"),/permission denied/);
  await db.exec("RESET ROLE; SET ROLE anon");
  await assert.rejects(db.query("SELECT id FROM commercial.dealer_applications"),/permission denied/);
 }finally{await db.close();}
});
