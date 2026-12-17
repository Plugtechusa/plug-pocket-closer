# PLUG: Pocket Closer
## AI-Powered Automotive Sales Training App
**Created by Henry Crockett | PLUG Media Group**

---

## Status

Functionally complete as a local, single-browser prototype: the full
19-module curriculum, gamification, tools, and a payment screen all work
end-to-end with data stored in `localStorage`. The Academy remains local-only. The separate Performance development
workspace now includes a staged server implementation and browser demo;
production services are not connected. See [Performance workspace setup](docs/PERFORMANCE_WORKSPACE.md).

## Quick Start

```bash
npm install
npm start
```

Opens at http://localhost:3000

Demo login: `demo@plugpocketcloser.com` / `PLUGdemo2026` (ships with the
Beginner track pre-completed so gamification/certificates have something
to show immediately).

## Project Structure

```
src/
├── App.jsx                    # Screen routing + Dashboard/ModuleView/Quiz
├── App.css / index.css        # Styling
├── index.js                   # React entry point
├── context/
│   └── SessionContext.jsx     # Auth + profile + progress state, shared via context
├── lib/
│   ├── auth.js                # Mock/local sign up, log in, log out, demo session
│   ├── profileStore.js        # Per-user profile persistence + streak logic
│   ├── progressStore.js       # Per-user module progress persistence
│   ├── gamification.js        # Points, badge evaluation, track-completion checks
│   ├── certificate.js         # Canvas-based certificate PNG generator
│   ├── stripe.js              # Stripe Checkout wiring (needs a publishable key)
│   └── storage.js             # localStorage read/write helpers
├── components/
│   ├── AuthScreens.jsx        # Sign up / log in / Try Demo
│   ├── Onboarding.jsx         # Industry + level selection
│   ├── Profile.jsx            # Name, rank, badges, certificates, streak
│   ├── RanksScreen.jsx
│   ├── Leaderboard.jsx        # Sample data — see caveat below
│   ├── ObjectionCrusher.jsx   # Objection-handling flashcard drill
│   ├── ScriptBuilder.jsx      # Assemble a script from curriculum building blocks
│   ├── LiveSimulator.jsx      # Self-practice roleplay + success-criteria checklist
│   └── Payment.jsx            # Pricing screen wired to Stripe Checkout
└── data/
    ├── beginnerModules.js     # Modules 0-9 (Beginner Automotive track)
    ├── advancedModules.js     # Modules 10-18 (Advanced Automotive track)
    ├── ranks.js / badges.js
    ├── objections.js          # Objection Crusher content
    ├── scriptBlocks.js        # Script Builder content
    └── pricingPlans.js        # Plan names/features + real Stripe Price IDs
```

## What's Built

- Landing page → sign up / log in / **Try Demo** (mock, local-only auth)
- Onboarding (industry + starting level)
- Module browser (Beginner / Advanced) with per-module progress
- Lesson viewer (Markdown-rendered), interactive scored quizzes
- Roleplay scenario reference viewer
- **Gamification**: points, 6-tier ranks, daily streaks, 8 badges
- **Profile** screen: editable name, rank, badges, streak, certificates
- **Certificate generator**: downloadable PNG on track completion (Canvas API, no external service)
- **Objection Crusher**: multiple-choice drill built from the curriculum's own objection-handling content
- **Script Builder**: mix-and-match opener/discovery/objection/close lines into a copyable script
- **Live Simulator**: self-practice mode — type your response, self-check against the module's success criteria
- **Leaderboard**: UI is real; the other names on it are labeled sample data (see caveat below)
- **Payment screen**: real plan names/features/Price IDs, Stripe Checkout wiring behind a publishable key

## What Still Needs Real Infrastructure

These aren't stubbed out of laziness — they each need an account/credential
this session doesn't have access to:

1. **Real auth + persistence (Supabase)** — `src/lib/auth.js` is
   deliberately isolated so swapping it for Supabase Auth shouldn't touch
   the rest of the app. Needs a Supabase project URL + anon key.
2. **Real leaderboard** — requires the same backend, so scores can be
   compared across actual users instead of one local browser.
3. **Live AI roleplay** — the current Live Simulator is a scripted
   self-practice tool, not a generative conversation. Real AI roleplay
   needs a backend endpoint (e.g. a Cloudflare Worker) holding an LLM API
   key — a browser-only app can't hold that key safely.
4. **Stripe Checkout** — `src/lib/stripe.js` is wired up but inert without
   a `REACT_APP_STRIPE_PUBLISHABLE_KEY` (see `.env.example`). It also uses
   Stripe's older client-only `redirectToCheckout` flow — worth confirming
   against current Stripe docs that this is still the right integration
   path for this account before relying on it; the modern recommended
   pattern creates the Checkout Session server-side.
5. **Deploy to Cloudflare Pages** — needs access to the Cloudflare account
   this should deploy to.

## Stripe Price IDs (Test Mode)
- Monthly: price_1TkX66K7kX9l615MGBefHCYu
- Annual: price_1TkXtaK7kX9l615MXwCBh94F
- Training: price_1TkY4BK7kX9l615MDtdzvBPT

Dollar amounts for these plans live in Stripe itself — this app has no way
to read them without a Stripe secret key on a backend, so the pricing
screen intentionally doesn't display invented numbers.


## Review branch: dealership products

This branch previews separate Academy enrollment and Performance dealership licensing, with a non-binding quote estimate. Owner-approved Academy and Performance prices are recorded; they are not connected to Stripe yet. No checkout or paid-access enforcement is enabled. See [model and staging verification](docs/DEALERSHIP_PLANS.md). Run `node --test tests/*.test.mjs`.

## Performance workspace

Select **Dealership Performance → Explore Demo Workspace** to explore all six
areas as a GM, manager or salesperson. See [Performance workspace](docs/PERFORMANCE_WORKSPACE.md)
for roles, training calculations, AI controls, staging setup and tests.

## Commercial pilot branch

See [commercial pilot setup and acceptance gates](docs/COMMERCIAL_PILOT.md) for verified Academy accounts, server-scored assessments, signed Stripe test-payment fulfillment, AI entitlement gates and Cloudflare Pages/Node API wiring. Production remains gated and test-mode billing cannot charge a real card.
