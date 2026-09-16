// Stripe Checkout wiring.
//
// IMPORTANT — please verify against current Stripe docs before relying on
// this: `stripe.redirectToCheckout({ lineItems, mode, ... })` is Stripe's
// older "client-only" Checkout integration, which historically required a
// Stripe account to have that legacy mode enabled and may not be available
// on newer accounts. Stripe's currently recommended pattern is to create
// the Checkout Session on a server (using your secret key) and redirect
// the browser to the returned session URL. I don't have a Stripe account,
// a publishable key, or a backend to create sessions in this environment,
// so I can't confirm which path will actually work for this project's
// Stripe account — check https://docs.stripe.com/checkout before shipping
// this.
//
// Until a REACT_APP_STRIPE_PUBLISHABLE_KEY is supplied (see .env.example),
// checkout buttons show an inline "not connected" message instead of
// silently failing.

let stripePromise = null;

function getPublishableKey() {
  return process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || "";
}

export function isStripeConfigured() {
  return Boolean(getPublishableKey());
}

async function getStripe() {
  if (!stripePromise) {
    const { loadStripe } = await import("@stripe/stripe-js");
    stripePromise = loadStripe(getPublishableKey());
  }
  return stripePromise;
}

export async function startCheckout(priceId) {
  if (!isStripeConfigured()) {
    return { ok: false, error: "Stripe isn't connected yet — add REACT_APP_STRIPE_PUBLISHABLE_KEY to enable checkout." };
  }
  const stripe = await getStripe();
  const { error } = await stripe.redirectToCheckout({
    lineItems: [{ price: priceId, quantity: 1 }],
    mode: "subscription",
    successUrl: `${window.location.origin}/?checkout=success`,
    cancelUrl: `${window.location.origin}/?checkout=cancelled`,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
