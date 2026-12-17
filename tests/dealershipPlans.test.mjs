import test from "node:test";
import assert from "node:assert/strict";
import { ACADEMY, PERFORMANCE_TIERS, quotePreview, getPerformanceTier } from "../src/data/dealershipPlans.js";
test("academy-only access is a one-time enrollment with no subscription",()=>{
  assert.deepEqual(quotePreview({enrollments:2}),{tierId:null,capacity:0,enrollments:2,enrollmentUnitCents:29900,trainingCents:59800,monthlyCents:0,initialCents:59800});
});
test("active membership preview offers member enrollment discount and separates recurring rate",()=>{
  const q=quotePreview({tierId:"dealership",enrollments:3});
  assert.equal(q.trainingCents,59700);
  assert.equal(q.monthlyCents,39900);
  assert.equal(q.initialCents,99600);
});
test("performance license remains the same after graduation or with no new students",()=>{
  const q=quotePreview({tierId:"dealership",enrollments:0});
  assert.equal(q.trainingCents,0); assert.equal(q.monthlyCents,39900);
  assert.equal(q.capacity,20);
});
test("all license capacities independent of enrollment quantity",()=>{
  for(const p of PERFORMANCE_TIERS)assert.equal(quotePreview({tierId:p.id,enrollments:50}).capacity,p.capacity);
});
test("rejects invalid inputs and unknown tiers",()=>{
  for(const n of [-1,NaN,1.1,501,"2",Infinity])assert.throws(()=>quotePreview({enrollments:n}),RangeError);
  assert.throws(()=>getPerformanceTier("invalid"),RangeError);
});
test("academy has distinct fixed term and member rates",()=>{
  assert.equal(ACADEMY.accessDays,90); assert.equal(ACADEMY.standardCents-ACADEMY.performanceMemberCents,10000);
});
