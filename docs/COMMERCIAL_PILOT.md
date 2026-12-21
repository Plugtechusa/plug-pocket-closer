# Commercial pilot: Academy, Performance, verified accounts and Stripe test checkout

This is an integration candidate for private staging, not a live commercial launch.
All approved prices are unchanged. The main app's fictional demo remains available;
the commercial branch retires insecure local password storage. No production
credentials, public provider project, paid transaction, or live model call was used
in local tests.

## What works in local verification

- A separate Supabase-backed identity for both products (email/password, email
  verification and password recovery, session kept in browser memory, optional TOTP
  MFA, server-side verification of identity and assurance). Academy and Performance
  use the same verified account. A real project and SMTP/redirect configuration
  are essential to test confirmation/recovery/MFA. This code includes optional
  manager MFA enforcement: turn it on for the staging pilot after verifying TOTP.
- Server-initiated Stripe hosted checkout in **test mode only**, approved product
  price verification, customer/order mapping, request idempotency, signed webhook,
  current Stripe resource reconciliation, separate one-time Academy enrollment
  credit and recurring Performance entitlement. Paid invoice period reconciliation
  and cancellation revoke Performance access; duplicate events are ignored. Academy
  refunds/disputes freeze affected credits pending operator review. Browser redirects
  never grant access. The server rejects live keys and live events.
- Academy enrollment invitation tied to a verified email, 90-day training clock
  on redemption, sequential module access, private 72-question starter assessment
  bank (four questions per module, shuffled options, server score and attempt limit),
  manager graduation review, separate Performance seat assignment after graduation.
  This is a pilot competency record, not independent/OEM accreditation. The original
  demo's publicly available answer keys cannot be used for paid score credit.
- Academy-only trainees can use universal AI roleplay under their own licensed
  enrollment; Performance trainees also have tailored dealership context and
  assigned practices. Shared AI limits keep both products within an account cap.
  No provider call occurs in tests; model availability and price must be verified
  against the owner's API project.
- Development test only: initial GM/GSM pilot location is provisioned by a
  trusted operator after verifying identity and dealership authorization, not by
  public self-registration. No fee is charged for provisioning.

## Deployment order for Cloudflare Pages plus Node API

1. Connect or sign into the existing owner Supabase/Stripe accounts. Create a
   **dedicated** Pocket Closer staging project in Supabase (not an unrelated business
   project); confirm any paid resource costs before provisioning. In Stripe use a
   dedicated test sandbox. Do not enable live charges or create unrelated products.
2. Apply, in order, `server/dealership_entitlements.sql`,
   `server/performance/schema.sql`, and `server/commercial/schema.sql` to the
   staging database. Review grants, RLS and PostgREST exposed schemas. Revoke any
   explicit grants to browser roles (anon/authenticated/public); these schemas
   are server-only. Create least-privilege backend runtime role: service use
   of the three private schemas; required read/write/row-lock privileges on
   entitlements, members, location, workspace and commercial tables; execute
   only the required dealership seat/credit/coach-access functions. Review
   separate migration/operator and runtime credentials; never use production
   superuser credentials in the app. Store connection URL as a backend secret.
3. Enable verified email sign-in and confirm email in staging Auth; configure
   custom SMTP and exact allowed redirects for the staging Cloudflare Pages URL,
   including `/?verified=1` and `/?verified=recovery`. Set appropriate password
   policies, abuse protection, rate limits, session expirations, and MFA. Run
   sign-up, verification, reset, revocation and TOTP enrollment/login tests.
4. Host Node 22+ API independently; Cloudflare Pages remains the static React
   frontend. The repo-root container build uses `server/performance/Dockerfile`
   (build context = root). For an existing Node service, run
   `cd server/performance && npm ci && npm run catalog && npm start`. The
   /health endpoint is a process liveness check, not a database readiness
   check. Configure a dedicated HTTPS API host, connection/TLS limits,
   minimal logging and alerts. Do not start this service with public
   credentials or use real customer data in the pilot.
5. In the backend secret store configure the fields in
   `server/performance/.env.example`. Set ALLOWED_ORIGIN to the exact
   staging Pages URL. Leave TEST_BILLING_ENABLED and PERFORMANCE_AI_ENABLED
   false initially. Cloudflare Pages build settings: repo root, npm run build,
   output build/. Only the public values in the root .env.example should be
   used in the frontend build. The Stripe and OpenAI secrets and DB URL must
   never be REACT_APP_ values. Build staging from this branch; do not publish
   production from it without approval.
6. A verified GM/GSM account ID is required; sign up through the staging app
   and verify the email, then have the authorized staging operator run:
   `node --env-file=server/performance/.env server/commercial/provision-cli.mjs VERIFIED_ADMIN_UUID "Admin Name" "Pilot Dealer"`
   at the repo root using the migration/operator DB credentials. Use a fictional
   dealership for initial testing. Operator provisioning creates a billing
   customer location; a separate payment is required for training/license.
7. In Stripe test mode create USD per-unit Prices matching the approved plan:
   Academy $299 standard, $199 active Performance member; recurring monthly
   $299/10, $399/20, $599/40, $899/75. Configure server environment mappings,
   restricted test API key where possible, and signed webhook endpoint
   `https://STAGING_API/api/billing/webhook` for checkout.session.completed,
   checkout.session.async_payment_succeeded, checkout.session.expired, invoice.paid,
   invoice.payment_failed, customer.subscription.updated, customer.subscription.deleted,
   charge.refunded and charge.dispute.created. Configure the Stripe test portal
   for payment method updates and cancellation only; do not allow tier edits.
   Set TEST_BILLING_ENABLED=true only after wiring. Test using provider-supplied
   test cards and simulated renewal/cancellation/failure. No real card needed.
8. Enable PERFORMANCE_AI_ENABLED only with a private OpenAI API project key,
   verified currently available model/rates, and owner-approved spend budget.
   Preview test conversation and grade using fictional details. Existing
   30 starts/user/month and shared global budget controls remain enforced.
   Provider project budget/rate limits are additional safeguards; local estimates
   are not guaranteed invoice caps. No API key in GitHub or Cloudflare frontend.
9. Set REQUIRE_MANAGER_MFA=true after the test GM has enrolled a TOTP authenticator;
   validate lower-assurance manager/billing requests are rejected and ordinary
   rep learning flow still works. Verify team access, role deactivation,
   account recovery, browser/token refresh, and role-based isolation.
10. Schedule server/performance/maintenance.sql and commercial/maintenance.sql.
    Set approved score/message transcript retention, backups and recovery tests.
    Add checkout event failure monitoring and regular Stripe reconciliation,
    including refunds/disputes on subscriptions, partial refunds, taxes, failed
    or delayed events, pending orders, reconciliation for expired/canceled
    orders, manual upgrades/downgrades, renewal races and idempotency retention.
    These are launch gates: canceled subscription orders currently require
    operator reconciliation before starting a replacement. Billing is strictly
    test mode; live Stripe activation, public self-service dealership provisioning,
    legal/tax/refund policies, and real backup/load/security tests are NOT included.

## Acceptance testing

```sh
npm ci
(cd server/performance && npm ci && npm run catalog)
node --test tests/*.test.mjs
CI=true npm run build
```

Database tests use PGlite, actual migrations and a mock Stripe API, with authentic
SDK-generated webhook signatures; AI replies are mocked. These are not evidence of
successful real Stripe checkout, SMTP, Supabase sign-in, or OpenAI provider
responses. Independently test all those in dedicated staging before launch.

## Elite roadmap after private pilot

- Explicit reporting lines, multiple dealership locations and groups, delegated
  closer/BDC coaching with granular scope and manager MFA enforced.
- Skill diagnostics and behavioral practice sequences by BDC/closer/manager;
  human-reviewed quality benchmark and a defensible certification standard.
- Hands-free voice roleplay with opt-in and controlled costs, scenario selection
  and progressively more complex customer behavior.
- Manager daily/weekly coaching workflow, scheduled reminders and notifications,
  escalation, audit trails, learning trends and dealership ROI dashboards.
- Verified OEM knowledge sources and dealership-specific inventory/process
  integrations; fact freshness, compliance review and no unverified promises.
- CRM/DMS integration with consent, secure minimal data sharing, and analytics
  separating training scores from real sales outcomes. Keep coaching distinct
  from automated employment decisions.
- Accessibility, PWA/mobile offline demo, onboarding emails, data export/deletion,
  provider incident handling, support and uptime monitoring.

## Training tools pilot upgrade

Script Builder accepts a fictional scenario and objective, channel and tone.
With live AI disabled, it explicitly generates an offline template preview
adapted to supported automotive goals; editing, regeneration, shortening and
copying require no provider call. Demo drafts are local to the browser session.
Verified users can save up to 20 private scripts (4,000 UTF-8 bytes each);
manager transfer creates a normal dealership playbook draft, not an approved
version. Managers must still select audience, verify sources and approve.
Objection Crusher now has 18 scenarios, six per difficulty. Questions and
options shuffle independently; each option has coaching feedback. Written
responses have a non-graded example while live AI is disabled. When authorized
and enabled, the server grades four evidence-based criteria (0–2 each).
These practice reports do not modify Academy certification, manager
assignments or Performance competency scores.

The tools endpoint verifies active membership/entitlements, requires manager
MFA when configured, never accepts a client score, and shares the existing
AI budget lock and usage ledger. Script/written grading share 10 requests/day
and 50/month per user, subject also to the existing 6/minute, 36/day and single
in-flight limits across AI tools; each call reserves $0.06 against the staged
global monthly budget (default $100). The configured model's existing estimated
usage formula is not an invoice; verify actual current provider pricing before
activation. At the reservation ceiling 50 tool requests would reserve up to $3
per user/month, with completed requests reconciled to estimated token usage.
The existing maintenance policy clears cached responses after 24 hours and
usage records after 90 days. Never enter actual customer personal information.

For existing databases, apply server/performance/training_tools_upgrade.sql
once (expands the ai_requests action check only; no data deletion or new
privileges). Keep PERFORMANCE_AI_ENABLED=false and TEST_BILLING_ENABLED=false
until separately authorized. Run `node --test tests/*.test.mjs`, the normal
production build, and `node tests/training-tools-browser.mjs` against a local
static build with Chromium. In the private pilot, generate and edit a template
in Academy and Performance; save a manager draft, transfer it to Playbook and
confirm it is not approved; explore all difficulty levels and written practice.
With a verified licensed test account, confirm private draft isolation and
revocation after deactivation. Before enabling paid AI, verify actual model
availability, provider token costs, budget enforcement, valid responses and
failure handling with a separately approved small test budget.

## Adaptive Objection Crusher

The adaptive pilot uses 36 authored starting cases across three levels, with
eight objection-handling skills, randomized answer order, five fictional buyer
styles, six training contexts and different second-stage follow-ups for a
strong first answer versus a missed first answer. It favors less-practiced
cases, avoids recent repeats when possible, and alternates targeted remedial
practice with broader coverage. The curated bank is finite: cases can repeat
after practice, especially when a particular focus and context are selected.

Three consecutive 100% (two of two) adaptive conversations at the current
level promote the learner; two consecutive 0% or 50% conversations at that
level reduce difficulty. Manually selected levels are practice, not promotion
evidence. Per-skill averages use the latest 60 conversations; histories retain
the latest 120 and a cumulative count. Each answer is scored server-side
against a privately stored challenge, expires after 30 minutes, and cannot be
submitted twice. Verified users retain progress by assigned dealership and
user; demo users retain fictional history on their device. Academy-only
accounts may practice universal cases. Performance adds configured new,
pre-owned and manufacturer contexts plus BDC and closing practice. Manufacturer
training is contextual and requires exact verified model facts, not invented
OEM specifications.

Managers see skill-level progress for authorized active team members and can
assign a targeted or personalized two-part objection drill, including recurring
cycles. Both stages must be answered before assignment completion. These scores
are developmental and intentionally separate from Academy graduation and the
existing knowledge/roleplay competency score. No written demo response is
assigned an AI score. Written coaching remains a separate practice bank with
all 36 authored scenarios.

The optional Generate fresh AI scenario button uses a strictly structured
two-stage generation request, the existing shared objection usage ledger,
same rate limits, and reservation against the monthly budget. No answer keys
are sent to the learner before submission. Live execution is disabled until
separately approved; structured generated cases and scoring were tested with
a mock provider, not actual model quality. The app validates four distinct,
reasonably balanced choices and valid answer indices, but human review of
case quality and actual model costs remains necessary before activation.
No new database schema or privileges are required: bounded progress lives
inside the existing locked, private workspace JSON. Usage counts remain in
the existing ledger. Test with `node --test tests/*.test.mjs` and the
training-tools browser acceptance script. Test manager assignment via demo
GM → Objection Crusher → Assign targeted drill, switch to the assigned rep,
complete both turns, then confirm completion and return to GM to see progress.

## Dealership signup (private pilot)
- Landing page → **Register My Dealership** → **Try signup demo**. The five steps cover business/contact, franchise and new/pre-owned training, plan and published price estimates, department/role counts, then confirmation. Demo uses local session-only fictional data and never submits payment or sends an invitation. The existing sample workspace remains separate.
- **Create verified dealer account** uses the existing Supabase email/password verification. One application per verified identity. Returning applicants sign in and refresh status. Registration records requested plans and role counts, not paid entitlements or employee identities.
- A combined quote assumes an active Performance subscription ($199 per Academy enrollment; otherwise $299). The actual order must honor the separate Stripe billing and webhook verification flow. No billing or AI flag is enabled by this migration.
- A private operator reviews the dealership and evidence of applicant authorization independently, checks duplicates/locations and verifies the email. Run `node server/commercial/dealer-review-cli.mjs list` with a separately authorized operator database connection via the environment (never paste credentials into shell history). To approve or reject: `node server/commercial/dealer-review-cli.mjs approve APPLICATION_UUID VERIFIED_EMAIL "Verification note"` (or `reject`). The backend application login has only column-scoped INSERT/SELECT, never review UPDATE. Approval creates the location, GM/GSM and applicable department templates, but no paid credits, seats or subscription. A rejected application requires operator follow-up; additional rooftops require review. Managers invite actual team members from the approved account once eligible. No automatic invitation email or live checkout is enabled by this increment.
- Apply `server/commercial/dealer_signup_upgrade.sql` once to the existing private staging database. Run `node --test tests/*.test.mjs`, the optimized frontend build and `node tests/dealer-signup-browser.mjs`; separately verify authenticated email confirmation, account access and test checkout in a real browser before launch.

## Platform owner console (private pilot)
The landing footer **Platform owner** opens a fictional owner demo or separately authorized owner sign-in. Direct route: `/?owner=1`. Standard dealership role, email address, or user metadata never grants owner access. The operator adds only an explicitly confirmed, email-verified Supabase Auth UUID with `node server/commercial/platform-owner-cli.mjs authorize USER_UUID VERIFIED_EMAIL` using a separate authorized admin database connection. Revoke via `revoke USER_UUID`. No owners are granted by the migration. AAL2 authentication is required for dashboard access and every administrative mutation.
Apply `server/commercial/platform_owner_upgrade.sql` after the dealer signup migration. The restricted app runtime cannot add owners, modify/delete action history, or finalize dealership applications. Owner decisions are immutable queued recommendations; operator checks independent authority and duplicates and runs `node server/commercial/platform-owner-cli.mjs reviews`, then `process-review ACTION_UUID VERIFIED_EMAIL "Independent verification note"`. This reuses the existing transaction and cannot create paid access. Support cases and updates are internal notes, not outgoing messages. Billing is observational only; no refunds, cancellation or entitlement changes are initiated by the owner console.
Reported monthly revenue is an estimate at published standard Performance tier rates, excludes custom rates, and is not settled revenue. Academy monthly credits exclude revocations; order face amounts are not receipts. AI ledger microdollars include estimated reservations, not the provider invoice. Monthly records are UTC. No transcripts, payment instruments, tokens or individual sales scores are returned. Demo data is separate and session-only. Pilot limits: 500 locations, 500 applications, 2,000 worklist actions; no silent truncation. Verify with `node --test tests/*.test.mjs`, optimized build, and `node tests/platform-owner-browser.mjs`. Live authenticated owner MFA and review/checkout testing remain separate acceptance steps.
