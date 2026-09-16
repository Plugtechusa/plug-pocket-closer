# PLUG: Pocket Closer
## AI-Powered Automotive Sales Training App
**Created by Henry Crockett | PLUG Media Group**

---

## Status: MVP

This is a first functional pass: a landing page plus a browsable, quizzable
version of the full 19-module curriculum (Beginner + Advanced tracks),
with progress saved locally in the browser. Auth, payments, AI roleplay,
gamification, and the extra tools described below are not built yet —
see "What Needs Building Next."

## Quick Start

```bash
npm install
npm start
```

Opens at http://localhost:3000

## Project Structure

```
src/
├── App.jsx                    # Main app - all screens and components
├── App.css / index.css        # Styling
├── index.js                   # React entry point
└── data/
    ├── beginnerModules.js     # Modules 0-9 (Beginner Automotive track)
    └── advancedModules.js     # Modules 10-18 (Advanced Automotive track)
```

## What's Built (MVP)

- Landing page
- Module browser (Beginner / Advanced tracks) with progress indicators
- Lesson viewer (Markdown-rendered curriculum content)
- Interactive quiz per module with scoring and explanations
- Roleplay scenario viewer (static — for practicing out loud, not yet AI-driven)
- Progress + points tracked in the browser (localStorage)

## What Needs Building Next

1. Auth (signup/login) + Supabase for real user data persistence
2. Gamification: points, ranks, streaks, badges, leaderboard
3. AI-powered roleplay (currently shows the scenario only)
4. Objection Crusher, Script Builder, Live Simulator tools
5. Certification + certificate generator
6. Stripe Checkout for live payments
7. Deploy to production hosting

## Stripe Price IDs (Test Mode, for future payment screen)
- Monthly: price_1TkX66K7kX9l615MGBefHCYu
- Annual: price_1TkXtaK7kX9l615MXwCBh94F
- Training: price_1TkY4BK7kX9l615MDtdzvBPT
