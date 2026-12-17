# Academy + Performance review branch

Owner approved these prices on December 17, 2026. They are not yet active Stripe products. The current prototype has
mock login and local progress; this branch changes the Upgrade/Plans screen
to an Academy/Performance quote estimator, separates the two products in a
configurable catalog, and includes a proposed database schema for recurring
licenses, reusable seats and one-time named enrollments. This branch does not
authorize checkout, change existing demo logic or upgrade production.

## Model

Academy: $299 standard / $199 active Performance member (approved prices),
90 days, 30 text-practice sessions per month (proposed). One purchased
enrollment may be assigned to one trainee. Graduation preserves credential
history and stops training access; Performance access depends on the active
license and reusable seat, not graduation. A cancelled Performance license does
not revoke an already-paid Academy term. Do not add two AI allowances together
for overlapping products; grant 30 completed practice sessions per user/month
plus enforce per-turn/request/budget limits. Confirm any extra usage or voice
upgrade separately; no unlimited AI usage or automatic overage billing.

Performance: recurring per rooftop, approved capacity 10/$299, 20/$399,
40/$599, 75/$899. Managers may oversee team training
without taking a salesperson seat (manager AI practice would require a paid
seat policy). New trainees purchase Academy separately. A replacement
salesperson may reuse a freed license seat, not a graduated Academy enrollment.
The discount is only available to a verified active member through a trusted
checkout endpoint, never from a browser toggle.

## Cost estimates (text, standard token rates, December 2026)
Example session: 9 customer calls at 2,800 input / 150 output tokens, plus
one evaluation at 5,000 input / 650 output. 30,200 input / 2,000 output overall.
- GPT-6.1 Terra ($1/$5 per million): $0.0402, budget $0.05025 with 25% contingency.
- GPT-6 Luna ($0.10/$0.50 per million): $0.00402.
- Luna customer calls + Terra evaluator: $0.011445, $0.014306 with cushion.
  Validate quality against human rubric before adopting hybrid. Voice excluded.
- At 30 sessions/person/month all-Terra buffered: $1.5075 per license seat.
- Stripe standard US domestic cards: 2.9% + $0.30, recurring Billing adds
  0.7% of volume. Other payment types, taxes, invoices, disputes can differ.
- Supabase Pro from $25/month including 8 GB database disk and 100 GB file
  storage. Cloudflare static Pages assets free. Shared backend, monitoring,
  database, hosting planning allowance $75/month; scale with real load.
- Approximate stored full text 15 KB/session (assumption), 1,000 users × 30
  sessions = 450 MB/month before indexes/overhead. Store scores/criterion
  summaries separately; set configurable retention/consent. Prior AI review
  uses 24-hour raw transcript expiry. Retain short score reports for trend
  analysis only subject to user agreement and privacy policy. Avoid video/audio
  uploads at launch.
- $399 license with 20 people × 30 sessions: AI $30.15, subscription/card fees
  $14.66, shared infrastructure $7.50 assuming 10 dealerships paying for $75
  shared platform => $346.69 before support/sales/payroll/tax, 86.9% direct
  contribution margin. One dealership absorbs $75 fixed cost: $279.19, 70.0%.
- $199 Academy member sale assuming 90 sessions over 3 months: AI $4.52,
  card payment $6.07 (one-time Checkout), allocate $5 of infra per enrollment:
  $183.41 (92.2%) contribution before support, sales, payroll and tax.
- Estimates do not include general overhead, sales commissions, refunds,
  implementation, support, email, tax, future price changes or provider charges
  beyond assumptions. Validate against pilot actual usage.

Official pricing:
https://developers.openai.com/api/docs/pricing
https://supabase.com/pricing
https://stripe.com/pricing
https://developers.cloudflare.com/pages/functions/pricing/

## Test & next steps

Run `node --test tests/dealershipPlans.test.mjs` with Node 22. Tests cover one-time
vs recurring, member discount preview, zero enrollments, capacity and validation.
Run `npm ci && npm run build` and review on mobile in staging. The JSX and SQL
have not been executed against a deployed application/database in this review.

Before enabling any checkout/auth:
- Complete verified Supabase login; segregate demo. Make dealership IDs/roles
  server-managed. Add a restricted server role + DB migrations and test row
  permission / function grants. Never trust localStorage for authorization.
- Implement checkout for one-time Academy vs recurring Performance on server;
  verified Stripe webhook event IDs and payment references must be idempotent.
  Configure and verify approved Stripe price IDs in test mode first; live activation requires separate approval. Enforce discount,
  capacity, term, assignment and revocation on server.
- Test concurrent seat claims, cancellation, membership expiry, leaving employee,
  reassignment, Academy graduation, valid/invalid cross-dealership access,
  duplicate payment, refund/chargeback, downgrade and webhook ordering. The
  schema assumes all mutations are through trusted backend transactions.
- Connect the previously proposed secure AI service and central usage meter to
  the union of active Academy and Performance access, per-user non-stacking
  allowance, scoped to verified rooftop. Build manager analytics and certificates
  from server-owned results; current existing progress is local and not trusted.
- No live API keys, subscriptions, repo main merge or deployment in this branch.


## Approved catalog / checkout preparation

The dealership price points are approved; usage assumptions are still subject to pilot validation. `server/checkout.mjs` is server-only, with separate one-time Academy and recurring Performance intents, manager/rooftop checks, a server-derived member discount, exact Price amount/currency/interval checks, and a disabled-by-default Stripe session payload builder. It makes no network calls. It is not yet wired to HTTP routes, verified authentication, trusted transactional orders, Stripe event verification or fulfillment. An actual billing integration must atomically reserve pending Performance orders, reconcile webhooks and enforce idempotency before allowing checkout. Use separate Stripe test/live keys and price maps; never use the prototype price IDs as approved live prices. Run `node --test tests/*.test.mjs` (11 local tests).
