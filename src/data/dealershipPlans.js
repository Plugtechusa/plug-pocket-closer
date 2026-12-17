// Owner-approved dealership pricing. Live Stripe mapping and payment activation remain disabled.
// All amounts are integer USD cents; no actual billing can be initiated here.
export const ACADEMY = Object.freeze({
  id: "academy",
  standardCents: 29900,
  performanceMemberCents: 19900,
  accessDays: 90,
  monthlyPracticeSessions: 30,
  features: ["19-module curriculum", "AI roleplay and scored coaching (planned)", "Beginner and advanced assessments", "Certificate of completion", "Manager training visibility (planned)"],
});

export const PERFORMANCE_TIERS = Object.freeze([
  Object.freeze({ id: "independent", name: "Independent", capacity: 10, monthlyCents: 29900 }),
  Object.freeze({ id: "dealership", name: "Dealership", capacity: 20, monthlyCents: 39900 }),
  Object.freeze({ id: "premier", name: "Premier", capacity: 40, monthlyCents: 59900 }),
  Object.freeze({ id: "elite", name: "Elite", capacity: 75, monthlyCents: 89900 }),
]);
export const PERFORMANCE_FEATURES = Object.freeze([
  "Reusable licensed salesperson seats",
  "Continuous AI roleplay and personalized coaching (planned)",
  "Manager-assigned practice and team reporting (planned)",
  "Ongoing skills assessments (planned)",
  "Discount on additional Academy enrollments",
]);
export const PERFORMANCE_SESSIONS_PER_REP_MONTH = 30;

export function getPerformanceTier(id) {
  const tier = PERFORMANCE_TIERS.find((p) => p.id === id);
  if (!tier) throw new RangeError("Unknown Performance tier.");
  return tier;
}

export function quotePreview({tierId=null,enrollments=0}={}) {
  if (!Number.isInteger(enrollments) || enrollments < 0 || enrollments > 500) {
    throw new RangeError("Enter 0–500 trainee enrollments.");
  }
  const tier = tierId === null ? null : getPerformanceTier(tierId);
  const enrollmentUnitCents = tier ? ACADEMY.performanceMemberCents : ACADEMY.standardCents;
  const trainingCents = enrollmentUnitCents * enrollments;
  return { tierId: tier?.id || null, capacity: tier?.capacity || 0, enrollments,
    enrollmentUnitCents, trainingCents, monthlyCents: tier?.monthlyCents || 0,
    initialCents: trainingCents + (tier?.monthlyCents || 0) };
}

export function formatUsd(cents) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(cents / 100);
}
