// Price IDs are the real Stripe test-mode IDs from the project README.
// Dollar amounts are intentionally NOT hardcoded here — they live in Stripe
// itself (whatever was configured for each Price ID) and this app has no
// way to read them without a Stripe secret key on a backend. Once
// checkout is wired up, Stripe's own Checkout page will display the
// correct amount.
export const PRICING_PLANS = [
  {
    id: "monthly",
    name: "Monthly",
    priceId: "price_1TkX66K7kX9l615MGBefHCYu",
    cadence: "per month",
    description: "Full access to the Beginner + Advanced curriculum, billed monthly.",
    features: ["All 19 modules", "Quizzes + progress tracking", "Cancel anytime"],
  },
  {
    id: "annual",
    name: "Annual",
    priceId: "price_1TkXtaK7kX9l615MXwCBh94F",
    cadence: "per year",
    description: "Everything in Monthly, billed annually.",
    features: ["All 19 modules", "Quizzes + progress tracking", "Best value for committed reps"],
  },
  {
    id: "training",
    name: "Training / Team",
    priceId: "price_1TkY4BK7kX9l615MDtdzvBPT",
    cadence: "",
    description: "For dealerships and sales teams onboarding multiple reps.",
    features: ["Everything in Annual", "Team progress visibility (planned)", "Onboarding support"],
  },
];
