import test from "node:test";
import assert from "node:assert/strict";
import {prepareCheckout,assertStripePrice,buildStripeSessionParams} from "../server/checkout.mjs";
const locationId="00000000-0000-4000-8000-000000000001",userId="00000000-0000-4000-8000-000000000002",requestId="00000000-0000-4000-8000-000000000003",orderId="00000000-0000-4000-8000-000000000004";
const trusted={locationId,userId,role:"manager",memberActive:true,performanceActive:false,performanceOrderPending:false};
const ids={academy_standard:"price_standard",academy_member:"price_member",performance_dealership:"price_team"};
const academy={product:"academy",locationId,requestId,quantity:2};
const performance={product:"performance",locationId,requestId,tierId:"dealership"};
test("Academy one-time payment, approved member discount only from trusted server state",()=>{
  const standard=prepareCheckout(academy,trusted,ids);
  assert.equal(standard.mode,"payment");assert.equal(standard.totalCents,59800);
  const member=prepareCheckout(academy,{...trusted,performanceActive:true},ids);
  assert.equal(member.totalCents,39800);assert.equal(member.priceId,"price_member");
  assert.throws(()=>prepareCheckout({...academy,performanceActive:true},trusted,ids),/quantity/);
});
test("Performance fixed monthly tier, no duplicate checkout for active/pending license",()=>{
  const plan=prepareCheckout(performance,trusted,ids);
  assert.equal(plan.mode,"subscription");assert.equal(plan.totalCents,39900);assert.equal(plan.capacity,20);
  assert.throws(()=>prepareCheckout(performance,{...trusted,performanceActive:true},ids),/duplicate/);
  assert.throws(()=>prepareCheckout(performance,{...trusted,performanceOrderPending:true},ids),/duplicate/);
});
test("no checkout for non-manager, wrong location, or forged price and missing configuration",()=>{
  assert.throws(()=>prepareCheckout(academy,{...trusted,role:"salesperson"},ids),/manager/);
  assert.throws(()=>prepareCheckout({...academy,locationId:userId},trusted,ids),/Invalid/);
  assert.throws(()=>prepareCheckout({...performance,priceId:"price_cheaper"},trusted,ids),/Invalid/);
  assert.throws(()=>prepareCheckout(academy,trusted,{}),/not configured/);
});
test("authoritative Stripe amount and interval must match configured approved price",()=>{
  const p=prepareCheckout(performance,trusted,ids);
  const valid={id:p.priceId,active:true,currency:"usd",unit_amount:39900,livemode:false,billing_scheme:"per_unit",type:"recurring",recurring:{interval:"month",interval_count:1}};
  assert.equal(assertStripePrice(p,valid),true);
  for(const v of [{...valid,unit_amount:3900},{...valid,currency:"eur"},{...valid,livemode:true},{...valid,recurring:{interval:"year",interval_count:1}}])
    assert.throws(()=>assertStripePrice(p,v),/does not match/);
});
test("session payload remains disabled by default; approved HTTPS origin and order-based idempotency",()=>{
  const p=prepareCheckout(academy,trusted,ids);
  const args={orderId,customerId:"cus_example",appOrigin:"https://example.test"};
  assert.throws(()=>buildStripeSessionParams(p,args),/disabled/);
  assert.throws(()=>buildStripeSessionParams(p,{...args,appOrigin:"https://example.test/not-origin",enabled:true}),/origin/);
  const out=buildStripeSessionParams(p,{...args,enabled:true});
  assert.equal(out.params.mode,"payment");assert.equal(out.params.line_items[0].quantity,2);
  assert.equal(out.idempotencyKey,"ppc_checkout_"+orderId);assert.equal(out.params.metadata.order_id,orderId);
  assert.equal(out.params.payment_intent_data.metadata.product,"academy_standard");
});
