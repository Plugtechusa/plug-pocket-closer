# Pocket Closer — Prospecting Center review

This is an additive feature for the existing commercial pilot. No new billing products, prices, database tables, customer records, social-media connection or CRM/DMS connection are required.

## Private demo
1. Open Dealership Performance -> Explore Demo Workspace.
2. Switch to a fictional salesperson; open Prospecting / Open Prospecting Center.
3. Enter the daily aggregates; save. Correct one and save again. History and the saved progress should update without creating a duplicate report.
4. Review daily targets and private monthly vehicle and income goals. Goal fields are not verified income and never appear in a manager's view.
5. Marketing Studio: choose social post, walkaround, personal brand, weekly calendar, referral or reactivation; describe the desired content without real customer information. Generate, edit and copy a template; save a private draft if desired.
6. Training: review the seven prospecting lessons. Academy also exposes the educational material and the marketing generator without the Performance activity log.
7. Switch to an authorized manager and review entries/assign targets. Switch to an unrelated team manager and verify they cannot see the report; a manager-assigned target cannot be overwritten by the salesperson.
8. Use the recommended skill practice or assign it to the selected employee. Recommendations are rule-based prompts, not AI-graded scores or employment assessments.

## Verified deployment
Deploy the frontend and Node service together after review. Existing commands use the active Performance license, verified membership, seat and existing manager MFA rule. The transactional workspace JSON supports additive fields and rejects unexpected keys, personal details and invalid numbers within the reporting command. It keeps one report per member per calendar day. A browser-local day is accepted with a one-day UTC boundary tolerance; the browser limits editing to today and 179 prior days. Only recent reports are returned, and reports older than 180 days are removed on activity writes; production retention/backups and scheduled purging still need an owner-approved maintenance policy. Salesperson self-reports do not change Academy scores or competency profiles. Daily completion is mean capped target achievement; disabled targets are excluded, and days with no report are shown as missing rather than zero.

Marketing uses the **existing** script endpoint, validated request, user and entitlement gates, global spend ledger and limits (including 10 tool requests/day, 50/month shared with other training tools; no separate charge or increased budget). Live model output requires the existing AI switch and key. Demo and AI-disabled mode use a clearly labeled editable template rather than pretend to be AI. No auto-posting or sending; users review and verify facts and permissions. Do not submit real customer information in descriptions or drafts.

## Checks
- `node --test tests/*.test.mjs`
- `npm run build`
- Local demo UI: serve `build` at localhost:8765 and run `node tests/prospecting-browser.mjs` (requires working local Chromium and Playwright).
- Before promoting the pilot, verify the mobile flow and real authenticated role/seat enforcement against a dedicated test dealership, and exercise the bounded AI endpoint with an enabled test budget.

## Remaining roadmap
The new numeric check-in, activity-based prompts, targets, private goals and Marketing Studio are the prospecting-focused increment. Natural-language check-in, interactive coaching with consented structured memory, and a daily personalized practice plan are implemented in the subsequent daily-coach review; see [Daily Sales Coach](DAILY_SALES_COACH.md). Verified individual subscriptions and live deployment remain separate work. The existing commercial pilot is dealership-oriented, so individual production subscriptions must not be simulated as licensed access. No payment activation, AI spend activation, deployment or security-policy changes are included in this review.
