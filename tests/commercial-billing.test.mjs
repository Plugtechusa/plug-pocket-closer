import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "../server/performance/node_modules/@electric-sql/pglite/dist/index.js";
import {createRequire} from "node:module";
const Stripe=createRequire(new URL("../server/performance/package.json",import.meta.url))("stripe");
import {createBillingService,billingLocations,billingStatus} from "../server/commercial/billing.mjs";
import {provisionPilot} from "../server/commercial/provision.mjs";
test("test billing is scoped, signed, idempotent and grants only verified paid entitlements",async()=>{
 const db=new PGlite(),conn={query:async(q,p=[])=>{const r=await db.query(q,p);return {...r,rowCount:r.affectedRows??r.rows.length}},release(){}},pool={query:conn.query,connect:async()=>conn};
 try{
  for(const name of ["dealership_entitlements.sql","performance/schema.sql","commercial/schema.sql"])await db.exec(await readFile(new URL("../server/"+name,import.meta.url),"utf8"));
  const admin={id:randomUUID(),email:"gm@example.test"},outsider={id:randomUUID(),email:"out@example.test"};
  const {locationId}=await provisionPilot(pool,{adminId:admin.id,adminName:"Test GM",name:"Test dealership"});
  const secret="whsec_testing_only_in_process",sdk=new Stripe("sk_test_fakeonly");
  const prices={academy_standard:"price_training",academy_member:"price_member",performance_independent:"price_license"};
  const current=new Map(),subscriptions=new Map();let createCount=0;
  const stripe={webhooks:sdk.webhooks,customers:{create:async()=>({id:"cus_test",livemode:false})},prices:{retrieve:async id=>({id,active:true,currency:"usd",livemode:false,billing_scheme:"per_unit",unit_amount:id===prices.academy_member?19900:29900,type:id===prices.performance_independent?"recurring":"one_time",recurring:id===prices.performance_independent?{interval:"month",interval_count:1}:null})},
   checkout:{sessions:{create:async params=>{createCount++;const price=params.line_items[0].price,qty=params.line_items[0].quantity,id="cs_test_"+createCount;
    const obj={id,livemode:false,customer:params.customer,metadata:params.metadata,url:"https://checkout.stripe.com/c/pay/"+id,status:"open",mode:params.mode,payment_status:"unpaid",amount_total:(price===prices.academy_member?19900:29900)*qty,currency:"usd",payment_intent:"pi_test"+createCount,subscription:params.mode==="subscription"?"sub_test":null,line_items:{has_more:false,data:[{price:{id:price},quantity:qty}]}};
    current.set(id,obj);return obj},retrieve:async id=>current.get(id)}},
   paymentIntents:{retrieve:async id=>{const s=[...current.values()].find(x=>x.payment_intent===id);return {id,livemode:false,currency:"usd",status:"succeeded",amount_received:s.amount_total,latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}}},
   subscriptions:{retrieve:async id=>subscriptions.get(id)},charges:{retrieve:async id=>({id,livemode:false,payment_intent:"pi_test1"})},billingPortal:{sessions:{create:async()=>({url:"https://billing.stripe.com/p/session/test"})}}};
  const svc=createBillingService({pool,stripe,enabled:true,priceIds:prices,origin:"https://staging.example.test",webhookSecret:secret});
  const sign=(type,object,eventId="evt_"+randomUUID().replaceAll("-",""))=>{const raw=Buffer.from(JSON.stringify({id:eventId,type,livemode:false,data:{object}}));return [raw,sdk.webhooks.generateTestHeaderString({payload:raw.toString(),secret})]};
  assert.equal((await billingLocations(pool,admin.id)).length,1);
  assert.deepEqual(await billingLocations(pool,outsider.id),[]);
  await assert.rejects(svc.checkout(outsider,{locationId,requestId:randomUUID(),product:"academy",quantity:2}),/GM\/GSM/);
  const req={locationId,requestId:randomUUID(),product:"academy",quantity:2};
  const order=await svc.checkout(admin,req);assert.match(order.url,/checkout.stripe.com/);
  assert.equal((await svc.checkout(admin,req)).orderId,order.orderId);assert.equal(createCount,1);
  assert.equal((await billingStatus(pool,admin.id,locationId)).credits.available,0);
  const session=current.get("cs_test_1");
  await assert.rejects(svc.webhook(Buffer.from("{}"),"bad signature"),/signature/);
  await svc.webhook(...sign("checkout.session.completed",session));assert.equal((await billingStatus(pool,admin.id,locationId)).credits.available,0);
  Object.assign(session,{status:"complete",payment_status:"paid"});
  const [raw,sig]=sign("checkout.session.completed",session);
  await svc.webhook(raw,sig);assert.equal((await svc.webhook(raw,sig)).duplicate,true);
  await svc.webhook(...sign("checkout.session.completed",session));assert.equal((await billingStatus(pool,admin.id,locationId)).credits.available,2);
  await svc.checkout(admin,{locationId,requestId:randomUUID(),product:"performance",tierId:"independent"});
  const recurring=current.get("cs_test_2");const start=Math.floor(Date.now()/1000)-60,end=start+30*86400;
  const sub={id:"sub_test",livemode:false,customer:"cus_test",metadata:recurring.metadata,status:"active",
   items:{data:[{price:{id:prices.performance_independent},quantity:1,current_period_start:start,current_period_end:end}],has_more:false},
   latest_invoice:{status:"open",currency:"usd",amount_paid:0,lines:{data:[]}}};
  subscriptions.set(sub.id,sub);
  await svc.webhook(...sign("customer.subscription.updated",sub));assert.equal((await billingStatus(pool,admin.id,locationId)).active,false);
  sub.latest_invoice={status:"paid",currency:"usd",amount_paid:29900,lines:{data:[{price:{id:prices.performance_independent},period:{start,end},amount:29900}]}};
  await svc.webhook(...sign("invoice.paid",{id:"in_paid",parent:{subscription_details:{subscription:"sub_test"}}}));assert.equal((await billingStatus(pool,admin.id,locationId)).active,true);
  await assert.rejects(svc.checkout(admin,{locationId,requestId:randomUUID(),product:"performance",tierId:"independent"}),/existing license/);
  await svc.checkout(admin,{locationId,requestId:randomUUID(),product:"academy",quantity:1});assert.equal(current.get("cs_test_3").amount_total,19900);
  sub.status="canceled";await svc.webhook(...sign("customer.subscription.deleted",sub));assert.equal((await billingStatus(pool,admin.id,locationId)).active,false);
  await svc.webhook(...sign("charge.refunded",{id:"ch_test"}));assert.equal((await billingStatus(pool,admin.id,locationId)).credits.available,0);
 }finally{await db.close()}
});
