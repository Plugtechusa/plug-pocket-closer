import {randomUUID} from "node:crypto";
import {prepareCheckout,assertStripePrice,buildStripeSessionParams,CheckoutError} from "../checkout.mjs";
import {transaction,lockLocation,one} from "../performance/store.mjs";
import {uuid} from "../performance/coach.mjs";
import {ACADEMY,PERFORMANCE_TIERS} from "../../src/data/dealershipPlans.js";
const fail=(status,message)=>{throw new CheckoutError(status,message);};
const idOf=o=>typeof o==="string"?o:o?.id;
const isStripeId=(v,prefix)=>typeof v==="string"&&new RegExp("^"+prefix+"_[A-Za-z0-9_]+$").test(v);
const knownUrl=(url,host)=>{try{const u=new URL(url);return u.protocol==="https:"&&u.hostname===host;}catch{return false;}};
const sameOrder=(o,req)=>o.location_id===req.locationId&&((req.product==="academy"&&o.mode==="payment"&&req.quantity===o.quantity)||(req.product==="performance"&&o.mode==="subscription"&&req.tierId===o.tier_id));
async function admin(c,locationId,userId){
 if(!uuid(locationId)||!uuid(userId))fail(400,"Invalid dealership location.");
 const row=await one(c,`SELECT l.name,m.active,w.state FROM dealership.locations l JOIN dealership.members m ON m.location_id=l.id AND m.user_id=$2 AND m.active AND m.role='manager'
 JOIN performance.workspaces w ON w.location_id=l.id WHERE l.id=$1`,[locationId,userId]);
 if(!row||!row.state.members.some(m=>m.id===userId&&m.role==="admin"&&m.active))fail(403,"GM/GSM permission required.");
 return row;
}
export async function billingLocations(pool,userId){
 const rows=(await pool.query(`SELECT l.id,l.name FROM dealership.locations l JOIN dealership.members m ON m.location_id=l.id AND m.user_id=$1 AND m.active AND m.role='manager'
 JOIN performance.workspaces w ON w.location_id=l.id WHERE EXISTS(SELECT 1 FROM jsonb_array_elements(w.state->'members') j WHERE j->>'id'=$1::text AND j->>'active'='true' AND j->>'role'='admin') ORDER BY l.name`,[userId])).rows;
 return rows;
}
export async function billingStatus(pool,userId,locationId){
 await admin(pool,locationId,userId);
 const license=await one(pool,"SELECT tier_id,capacity,starts_at,ends_at,status FROM dealership.performance_licenses WHERE location_id=$1",[locationId]);
 const credits=await one(pool,"SELECT count(*) FILTER(WHERE user_id IS NULL AND revoked_at IS NULL)::int AS available,count(*) FILTER(WHERE user_id IS NOT NULL AND revoked_at IS NULL)::int AS assigned FROM dealership.academy_enrollments WHERE location_id=$1",[locationId]);
 const orders=(await pool.query("SELECT id,item,quantity,state,created_at FROM commercial.orders WHERE location_id=$1 ORDER BY created_at DESC LIMIT 20",[locationId])).rows;
 const active=license?.status==="active"&&new Date(license.starts_at)<=new Date()&&new Date(license.ends_at)>new Date();
 return {license:license||null,active:Boolean(active),credits,orders,plans:{academyStandard:ACADEMY.standardCents,academyMember:ACADEMY.performanceMemberCents,performance:PERFORMANCE_TIERS}};
}
export function readPriceIds(env){return Object.fromEntries(["academy_standard","academy_member",...PERFORMANCE_TIERS.map(t=>"performance_"+t.id)].map(k=>[k,env["STRIPE_PRICE_"+k.toUpperCase()]]));}
export function createBillingService({pool,stripe,enabled=false,priceIds={},origin,webhookSecret}){
 // Intentionally test mode only for this pilot build. Live charging is a separate gate.
 function requireBilling(){if(!enabled||!stripe||!webhookSecret||!origin)fail(503,"Test billing is not enabled.");}
 async function checkout(user,req){
  requireBilling();
  if(!req||!uuid(req.locationId)||!uuid(req.requestId))fail(400,"Invalid order request.");
  // Location lock, then durable order claim before calling Stripe. Same request is safe to retry.
  const claimed=await transaction(pool,async c=>{
   await lockLocation(c,req.locationId);await admin(c,req.locationId,user.id);
   const existing=await one(c,"SELECT * FROM commercial.orders WHERE request_id=$1",[req.requestId]);
   if(existing){
    if(existing.user_id!==user.id||!sameOrder(existing,req))fail(409,"Request ID already used.");
    if(existing.state!=="pending")fail(409,"Order is no longer payable.");
    return existing;
   }
   const current=await one(c,"SELECT status FROM dealership.performance_licenses WHERE location_id=$1 AND status='active' AND starts_at<=now() AND ends_at>now()",[req.locationId]);
   // Existing provider subscription (even if never renewed) needs cancellation/reconciliation, not duplicate billing.
   const pending=await one(c,"SELECT 1 FROM commercial.orders WHERE location_id=$1 AND mode='subscription' AND state IN ('pending','review','fulfilled')",[req.locationId]);
   const intent=prepareCheckout(req,{userId:user.id,locationId:req.locationId,role:"manager",memberActive:true,performanceActive:!!current,performanceOrderPending:!!pending},priceIds);
   const orderId=randomUUID();
   return one(c,`INSERT INTO commercial.orders(id,request_id,location_id,user_id,item,mode,price_id,unit_cents,quantity,tier_id,capacity,state)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'pending') RETURNING *`,[orderId,intent.requestId,intent.locationId,intent.userId,intent.item,intent.mode,intent.priceId,intent.unitCents,intent.quantity,intent.tierId,intent.capacity]);
  });
  if(claimed.session_url){if(!knownUrl(claimed.session_url,"checkout.stripe.com"))fail(503,"Checkout unavailable.");return {url:claimed.session_url,orderId:claimed.id};}
  // Customer mapping is serialized per location to avoid duplicate customers.
  const customerId=await transaction(pool,async c=>{
   await lockLocation(c,claimed.location_id);await admin(c,claimed.location_id,user.id);
   const old=await one(c,"SELECT stripe_customer_id FROM commercial.customers WHERE location_id=$1",[claimed.location_id]);
   if(old)return old.stripe_customer_id;
   const created=await stripe.customers.create({metadata:{location_id:claimed.location_id}},{idempotencyKey:"ppc_customer_"+claimed.location_id});
   if(!isStripeId(created.id,"cus")||created.livemode!==false)fail(503,"Unexpected Stripe customer.");
   await c.query("INSERT INTO commercial.customers(location_id,stripe_customer_id) VALUES($1,$2)",[claimed.location_id,created.id]);
   return created.id;
  });
  const intent={requestId:claimed.request_id,userId:claimed.user_id,locationId:claimed.location_id,item:claimed.item,mode:claimed.mode,quantity:claimed.quantity,priceId:claimed.price_id,unitCents:claimed.unit_cents,tierId:claimed.tier_id,capacity:claimed.capacity};
  const price=await stripe.prices.retrieve(intent.priceId);
  assertStripePrice(intent,price,{liveMode:false});
  const {params,idempotencyKey}=buildStripeSessionParams(intent,{orderId:claimed.id,customerId,appOrigin:origin,enabled:true});
  // Save expected customer before provider call; webhook may arrive before session response.
  await pool.query("UPDATE commercial.orders SET stripe_customer_id=$1 WHERE id=$2 AND state='pending'",[customerId,claimed.id]);
  const session=await stripe.checkout.sessions.create({...params,payment_method_types:["card"]},{idempotencyKey});
  if(session.livemode!==false||!isStripeId(session.id,"cs")||!knownUrl(session.url,"checkout.stripe.com")||idOf(session.customer)!==customerId)fail(503,"Stripe checkout unavailable.");
  await pool.query("UPDATE commercial.orders SET session_ref=$1,session_url=$2,updated_at=now() WHERE id=$3 AND state='pending'",[session.id,session.url,claimed.id]);
  return {url:session.url,orderId:claimed.id};
 }
 async function portal(user,locationId){
  requireBilling();await admin(pool,locationId,user.id);
  const row=await one(pool,"SELECT stripe_customer_id FROM commercial.customers WHERE location_id=$1",[locationId]);if(!row)fail(404,"No billing account.");
  const session=await stripe.billingPortal.sessions.create({customer:row.stripe_customer_id,return_url:origin+"/"});
  if(!knownUrl(session.url,"billing.stripe.com"))fail(503,"Billing portal unavailable.");
  return {url:session.url};
 }
 function verifyEvent(raw,signature){
  requireBilling();if(!Buffer.isBuffer(raw)||typeof signature!=="string"||raw.length>524288)fail(400,"Invalid webhook.");
  let event;try{event=stripe.webhooks.constructEvent(raw,signature,webhookSecret);}catch{fail(400,"Invalid webhook signature.");}
  if(event.livemode!==false||!isStripeId(event.id,"evt"))fail(400,"Unexpected billing mode.");
  return event;
 }
 async function webhook(raw,signature){
  const event=verifyEvent(raw,signature);
  // Verify signature, then fetch CURRENT Stripe object rather than trust stale event snapshots.
  let live=null,kind=null,orderId=null,paidIntent=null;
  const o=event.data.object;
  if(["checkout.session.completed","checkout.session.async_payment_succeeded","checkout.session.expired"].includes(event.type)){
   kind="session";live=await stripe.checkout.sessions.retrieve(o.id,{expand:["line_items"]});
   orderId=live.metadata?.order_id;
   if(live.mode==="payment"&&live.payment_status==="paid")paidIntent=await stripe.paymentIntents.retrieve(idOf(live.payment_intent),{expand:["latest_charge"]});
  }else if(["invoice.paid","invoice.payment_failed","customer.subscription.updated","customer.subscription.deleted"].includes(event.type)){
   const sub=event.type.startsWith("invoice.")?idOf(o.parent?.subscription_details?.subscription||o.subscription):o.id;
   if(sub){kind="subscription";live=await stripe.subscriptions.retrieve(sub,{expand:["latest_invoice"]});orderId=live.metadata?.order_id;}
  }else if(["charge.refunded","charge.dispute.created"].includes(event.type)){
   // Refund/dispute freezes the associated order for an operator (including partial refunds).
   kind="charge";live=event.type==="charge.dispute.created"?await stripe.charges.retrieve(idOf(o.charge)):await stripe.charges.retrieve(o.id);
  }
  return transaction(pool,async c=>{
   if(!await one(c,"INSERT INTO commercial.events(id,type) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING id",[event.id,event.type]))return {duplicate:true};
   if(!kind)return {ignored:true};
   if(live.livemode!==false)fail(400,"Unexpected Stripe object mode.");
   const order=kind==="charge"?await one(c,"SELECT * FROM commercial.orders WHERE payment_intent_ref=$1",[idOf(live.payment_intent)]):uuid(orderId)?await one(c,"SELECT * FROM commercial.orders WHERE id=$1",[orderId]):null;
   if(!order)return {ignored:true};
   await lockLocation(c,order.location_id);
   const fresh=await one(c,"SELECT * FROM commercial.orders WHERE id=$1 FOR UPDATE",[order.id]);
   if(kind==="charge"){
    if(fresh.mode!=="payment")return {ignored:true};
    await c.query("UPDATE dealership.academy_enrollments SET revoked_at=COALESCE(revoked_at,now()) WHERE billing_line_ref LIKE $1",[fresh.id+":%"]);
    await c.query("UPDATE commercial.orders SET state='review',updated_at=now() WHERE id=$1",[fresh.id]);
    return {review:true};
   }
   if(idOf(live.customer)!==fresh.stripe_customer_id||live.metadata?.location_id!==fresh.location_id||live.metadata?.product!==fresh.item)fail(409,"Stripe order metadata mismatch.");
   if(kind==="session"){
    if(fresh.session_ref&&fresh.session_ref!==live.id)fail(409,"Checkout session mismatch.");
    if(live.status==="expired"&&fresh.state==="pending"){
     await c.query("UPDATE commercial.orders SET state='expired',updated_at=now() WHERE id=$1",[fresh.id]);return {expired:true};
    }
    if(fresh.state!=="pending"||live.status!=="complete"||live.payment_status!=="paid")return {ignored:true};
    const lines=live.line_items?.data||[];
    if(live.mode!==fresh.mode||lines.length!==1||live.line_items.has_more||idOf(lines[0].price)!==fresh.price_id||lines[0].quantity!==fresh.quantity||live.currency!=="usd"||live.amount_total!==fresh.unit_cents*fresh.quantity)fail(409,"Checkout amount mismatch.");
    if(fresh.mode==="subscription"){
     // invoice/subscription webhook is the sole subscription access grant.
     const sub=idOf(live.subscription);if(!isStripeId(sub,"sub"))fail(409,"Subscription missing.");
     await c.query("UPDATE commercial.orders SET session_ref=$1,subscription_ref=$2,updated_at=now() WHERE id=$3",[live.id,sub,fresh.id]);
     return {waitingForInvoice:true};
    }
    const pi=idOf(live.payment_intent);if(!isStripeId(pi,"pi")||paidIntent?.id!==pi||paidIntent.status!=="succeeded"||paidIntent.livemode!==false||paidIntent.currency!=="usd"||paidIntent.amount_received!==fresh.unit_cents*fresh.quantity||paidIntent.latest_charge?.paid!==true||paidIntent.latest_charge.refunded||paidIntent.latest_charge.amount_refunded>0||paidIntent.latest_charge.disputed)fail(409,"Payment could not be reconciled.");
    for(let i=0;i<fresh.quantity;i++)await c.query("INSERT INTO dealership.academy_enrollments(id,location_id,paid_cents,billing_line_ref) VALUES($1,$2,$3,$4) ON CONFLICT(billing_line_ref) DO NOTHING",[randomUUID(),fresh.location_id,fresh.unit_cents,fresh.id+":"+i]);
    await c.query("UPDATE commercial.orders SET session_ref=$1,payment_intent_ref=$2,state='fulfilled',updated_at=now() WHERE id=$3",[live.id,pi,fresh.id]);
    return {fulfilled:true};
   }
   // Current subscription details must match original order. No self-service plan change yet.
   if(fresh.mode!=="subscription"||fresh.state==="expired"||fresh.state==="review"||(fresh.subscription_ref&&fresh.subscription_ref!==live.id))return {ignored:true};
   const items=live.items?.data||[];
   if(live.items?.has_more||items.length!==1||idOf(items[0].price)!==fresh.price_id||items[0].quantity!==1){
    await c.query("UPDATE commercial.orders SET state='review',updated_at=now() WHERE id=$1",[fresh.id]);
    await c.query("UPDATE dealership.performance_licenses SET status='inactive' WHERE location_id=$1 AND billing_subscription_ref=$2",[fresh.location_id,live.id]);
    return {review:true};
   }
   if(live.status!=="active"||live.pause_collection){
    await c.query("UPDATE dealership.performance_licenses SET status='inactive' WHERE location_id=$1 AND billing_subscription_ref=$2",[fresh.location_id,live.id]);return {inactive:true};
   }
   const invoice=live.latest_invoice;
   const start=items[0].current_period_start??live.current_period_start,end=items[0].current_period_end??live.current_period_end;
   if(!invoice||typeof invoice!=="object"||invoice.status!=="paid"||invoice.currency!=="usd"||invoice.amount_paid<fresh.unit_cents||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end*1000<=Date.now()||start*1000>Date.now()+300000)return {waitingForInvoice:true};
   const paidLines=invoice.lines?.data||[];if(invoice.lines?.has_more||!paidLines.some(line=>idOf(line.pricing?.price_details?.price||line.price)===fresh.price_id&&line.period?.start===start&&line.period?.end===end&&line.amount>=fresh.unit_cents))return {waitingForInvoice:true};
   const existing=await one(c,"SELECT billing_subscription_ref FROM dealership.performance_licenses WHERE location_id=$1",[fresh.location_id]);
   if(existing&&existing.billing_subscription_ref!==live.id)fail(409,"Existing subscription must be reconciled.");
   await c.query(`INSERT INTO dealership.performance_licenses(location_id,tier_id,capacity,starts_at,ends_at,status,billing_subscription_ref)
    VALUES($1,$2,$3,$4,$5,'active',$6) ON CONFLICT(location_id) DO UPDATE SET starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,status='active'`,[fresh.location_id,fresh.tier_id,fresh.capacity,new Date(start*1000).toISOString(),new Date(end*1000).toISOString(),live.id]);
   await c.query("UPDATE commercial.orders SET subscription_ref=$1,state='fulfilled',updated_at=now() WHERE id=$2",[live.id,fresh.id]);return {fulfilled:true};
  });
 }
 return {checkout,portal,webhook,enabled};
}
