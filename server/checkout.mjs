// Server-only checkout preparation. This module makes NO network requests.
// Invoke only behind verified auth, DB transaction/claim, and disabled-by-default
// billing feature flag. Actual session creation and fulfillment are separate.
import { ACADEMY, getPerformanceTier } from "../src/data/dealershipPlans.js";
const uuid = v => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const stripeId = (value, prefix) => typeof value === "string" && new RegExp("^"+prefix+"_[A-Za-z0-9]+$").test(value);
export class CheckoutError extends Error { constructor(status,message){super(message);this.status=status;} }
const fail=(status,message)=>{throw new CheckoutError(status,message);};

export function prepareCheckout(request, trusted, priceIds) {
  // trusted must be built server-side from a verified manager and current
  // dealership membership/license/checkout claims. Never parse it from JSON.
  if(!trusted || !uuid(trusted.userId) || !uuid(trusted.locationId) ||
    trusted.role!=="manager" || trusted.memberActive!==true)
    fail(403,"An active dealership manager is required.");
  if(!request || typeof request!=="object" || Array.isArray(request) ||
    request.locationId!==trusted.locationId || !uuid(request.requestId))
    fail(400,"Invalid checkout request.");
  let quantity=1, item, mode, unitCents, capacity=null, tierId=null;
  if(request.product==="academy"){
    const keys=["product","locationId","requestId","quantity"];
    if(Object.keys(request).some(k=>!keys.includes(k)) || !Number.isInteger(request.quantity) || request.quantity<1 || request.quantity>500)
      fail(400,"Academy enrollment quantity must be 1–500.");
    mode="payment"; quantity=request.quantity;
    item=trusted.performanceActive===true?"academy_member":"academy_standard";
    unitCents=item==="academy_member"?ACADEMY.performanceMemberCents:ACADEMY.standardCents;
  }else if(request.product==="performance"){
    const keys=["product","locationId","requestId","tierId"];
    if(Object.keys(request).some(k=>!keys.includes(k)))fail(400,"Invalid Performance request.");
    if(trusted.performanceActive===true||trusted.performanceOrderPending===true)
      fail(409,"Manage the existing license rather than create a duplicate.");
    let tier;try{tier=getPerformanceTier(request.tierId)}catch{fail(400,"Unknown Performance tier.")}
    mode="subscription";tierId=tier.id;item="performance_"+tier.id;
    unitCents=tier.monthlyCents;capacity=tier.capacity;
  }else fail(400,"Unknown product.");
  const priceId=priceIds?.[item];
  if(!stripeId(priceId,"price"))fail(503,"Billing is not configured for this product.");
  return Object.freeze({requestId:request.requestId,userId:trusted.userId,locationId:trusted.locationId,
    item,mode,quantity,priceId,unitCents,tierId,capacity,totalCents:unitCents*quantity});
}

// Compare the actual Stripe Price returned by authenticated server-side API
// with the approved catalog. Fail closed on stale/mismatched/test-vs-live IDs.
export function assertStripePrice(intent, price, {liveMode=false}={}) {
  if(!price || price.id!==intent.priceId || price.active!==true || price.currency!=="usd" ||
    price.unit_amount!==intent.unitCents || price.livemode!==liveMode || price.billing_scheme!=="per_unit" ||
    (intent.mode==="payment"&&(price.type!=="one_time"||price.recurring!=null)) ||
    (intent.mode==="subscription"&&(price.type!=="recurring"||price.recurring?.interval!=="month"||price.recurring?.interval_count!==1)))
    fail(503,"Configured Stripe price does not match the approved plan.");
  return true;
}

export function buildStripeSessionParams(intent, {orderId,customerId,appOrigin,enabled=false}={}) {
  if(enabled!==true)fail(503,"Billing is disabled.");
  if(!uuid(orderId)||!stripeId(customerId,"cus"))fail(500,"Missing trusted order or customer.");
  let origin;try{origin=new URL(appOrigin)}catch{fail(500,"Invalid app origin.");}
  if(origin.origin!==appOrigin||origin.protocol!=="https:")fail(500,"HTTPS app origin required.");
  const metadata={order_id:orderId,location_id:intent.locationId,product:intent.item};
  // No authorization happens from the success redirect. A verified webhook
  // and reconciliation of the stored order must grant the actual access.
  const params={mode:intent.mode,customer:customerId,line_items:[{price:intent.priceId,quantity:intent.quantity}],
    client_reference_id:orderId,metadata,
    success_url:origin.origin+"/?checkout=success",cancel_url:origin.origin+"/?checkout=cancelled"};
  if(intent.mode==="subscription")params.subscription_data={metadata};
  else params.payment_intent_data={metadata};
  return {params,idempotencyKey:"ppc_checkout_"+orderId};
}
