# Pocket Closer Performance — development branch

## Experience and roles

Open the app and select **Dealership Performance → Explore Demo Workspace**. The Academy's original demo remains accessible. The demo uses fictional people and a synthetic dealership; it saves changes locally in the browser, supports role switching, and makes no AI or payment calls. Reset it from the demo settings if desired.

| Area | Function |
|---|---|
| Dealership and teams | Location-based access, GM/GSM leadership, optional New Car and Used Car Managers, Sales Managers, Closers, Sales Staff and a dedicated BDC Manager/Staff team, manager assignment, verified email-bound invitations, seat limits, member reassignment and deactivation. |
| Performance dashboard | Team and individual progress, assessment history, skills, overdue work, measured vs. unmeasured competencies and coaching notes. |
| Communication | Dealership/team announcements, comments and required acknowledgments, private manager-to-representative coaching. |
| Continuous development | Personalized 30-day development plans, individual or team assignments, daily/weekly cycles, scored knowledge checks, curriculum-linked drills, roleplay assessments and manager review. |
| Training pathways | Universal automotive, new/used, and configured manufacturer pathways; manufacturer scenarios are explicitly tied to the selected make and dealership-approved content. No assumed trim, specifications, incentives or OEM certifications. |
| Playbook | Draft, manager-approved, revised and archived scripts and strategies, with version and audience controls. Only applicable approved scripts inform live roleplay. |

Knowledge scores are computed from answers, not self-ratings. Eight competencies use the latest five eligible results across both types within a rolling 90-day window; when both exist, 70% roleplay and 30% knowledge, otherwise the available type is provisional. Unmeasured skills are not treated as zero. Aggregate results are training indicators only, not sales volume, official certification or employment decisions. No CRM integration is included.

Live AI uses the existing curriculum's 18 scenarios, customer dialogue, adaptive objections, a structured rubric with verified transcript evidence, suggested next responses and focused practice. Server computes the numeric score from rubric marks and rejects invalid output. Demo offers original offline manual roleplay without awarding a fabricated AI grade; demonstration dashboard examples are fictional.

A verified GM/GSM with no teams opens directly to Dealership Settings for initial setup and can create department teams during setup or later, and then invite and assign staff by job title and team. Titles remain separate from permission tiers. Managers can supervise multiple assigned teams; closers and BDC staff have training-seat access rather than full manager permissions. Direct individual reporting-line/closer delegated coaching access is not yet implemented.

## Staging configuration (not deployed)

1. Use a dedicated Supabase staging project with confirmed-email authentication, PostgreSQL and secure network access. Apply `server/dealership_entitlements.sql` then `server/performance/schema.sql` as database admin. Never grant browser roles database access. Create a limited trusted service database role: schema usage; SELECT on dealership location/license/member/seat/enrollment tables (and UPDATE privilege on location rows for row locks); INSERT/UPDATE for member records; INSERT/DELETE for seats; EXECUTE on assign/release_performance_seat; SELECT/INSERT/UPDATE/DELETE on the performance tables. Review exact grant privileges and revoke all unnecessary access before exposing the service.
2. Configure a staging location and explicitly authorized test license by an administrator, with correct capacity, dates and status. Verify the dealership admin's user UUID in Supabase Auth. In `server/performance`: `npm ci && npm run catalog`, copy `.env.example` to `.env`, set private DB credentials and auth URL/public key, and run `node --env-file=.env provision.mjs LOCATION_UUID VERIFIED_ADMIN_UUID "Name" "Dealership"`. This does not buy or create a license. The runtime independently checks active licenses and licensed seats.
3. Start the service with `PERFORMANCE_ENABLED=true` only in approved staging. Use HTTPS in production. Set `ALLOWED_ORIGIN` to the exact deployed app origin. Set the three public frontend Performance/Supabase variables from root `.env.example` and rebuild. Keep database and OpenAI secrets in server environment only. Sign in using the separate verified Performance access route. Copy the invitation code to a recipient through a trusted private channel; automatic invite emails are not included. Only a verified account matching the invited email may claim a code.
4. Start with `PERFORMANCE_AI_ENABLED=false`. After approving provider access, confirm model availability, current provider prices and budget, then set the server's `OPENAI_API_KEY` and turn on AI in staging. No API keys or external provider usage are necessary for demos or automated tests.
5. Schedule `maintenance.sql` daily and verify raw transcript and response replay removal after their 24-hour intended lifecycle (cleanup may lag by the scheduled interval). Compact coaching summaries are retained; adopt and enforce a separate location-level retention/deletion and backup policy before launch. Do not enter customer or employee sensitive data into practice conversations.
6. Connect and verify Stripe server checkout/webhooks and entitlements separately before accepting real payments. The approved pricing schedule remains in `docs/DEALERSHIP_PLANS.md`; neither this feature nor demo purchases/charges a license. Original Academy mock login remains unchanged, and whole-app identity migration still needs a separate implementation.

## Usage and cost controls

Default AI budget is $100/month across the deployed service (100,000,000 microdollars); owner can configure `MONTHLY_BUDGET_MICRO`. 30 sessions per user/month, three starts daily, maximum ten salesperson turns per session, one in-flight request per user, six requests/minute, 36 per day, and maximum message length 800 bytes. Request reservations, token metering with a conservative 25% contingency, idempotency keys and locking prevent unchecked concurrent spend. The per-request reservation is $0.06; provider usage is reconciled from actual token counts. Costs use the configured planning assumption of $1/million input and $5/million output, not a guaranteed provider price; verify against actual pricing and invoices before enabling. At an illustrative 15,000 input + 5,000 output tokens, a session is $0.04 before contingency, $0.05 after; 30 such sessions per active rep would be about $1.50/month. Usage depends on length and model; hosting, payment fees, storage, taxes, human support and provider overages are separate. Cost controls are internal estimates, not a hard provider invoice guarantee. Failed/ambiguous requests preserve reservations; monitor the spend ledger and provider project limits. Knowledge checks remain available when AI is disabled or limited.

## Verification

From the repo root:
```bash
npm ci
(cd server/performance && npm ci && npm run catalog)
node --test tests/*.test.mjs
CI=true npm run build
```
The database integration tests use embedded PGlite and mock provider responses; they exercise actual schema, invite redemption, license seats, tenant isolation, grading, idempotency and deactivation. For browser smoke tests, install Playwright and Chromium in a test environment, serve the built frontend over localhost, and run `CHROMIUM_PATH=/path/to/chrome BASE_URL=http://localhost:8765 node tests/performance-browser.mjs`. No actual paid AI, real Supabase credentials, Stripe transactions or public deployment are tested. Validate actual staging identity flows, CORS, SSL, concurrent seat allocation, usage reconciliation, provider failures, restoration and access revocation with real staging services before production.
