import React, { useState } from "react";
import { PRICING_PLANS } from "../data/pricingPlans";
import { isStripeConfigured, startCheckout } from "../lib/stripe";

export default function Payment() {
  const [message, setMessage] = useState("");
  const configured = isStripeConfigured();

  async function handleSubscribe(priceId) {
    setMessage("");
    const result = await startCheckout(priceId);
    if (!result.ok) setMessage(result.error);
  }

  return (
    <div className="tool-screen">
      <h2>Upgrade</h2>
      {!configured && (
        <div className="notice-banner">
          Stripe isn't connected in this environment yet. Add a{" "}
          <code>REACT_APP_STRIPE_PUBLISHABLE_KEY</code> to enable real checkout — see{" "}
          <code>.env.example</code>.
        </div>
      )}
      {message && <div className="notice-banner">{message}</div>}

      <div className="pricing-grid">
        {PRICING_PLANS.map((plan) => (
          <div key={plan.id} className="pricing-card">
            <h3>{plan.name}</h3>
            <p className="muted">{plan.description}</p>
            <ul>
              {plan.features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
            <button className="btn btn-primary" onClick={() => handleSubscribe(plan.priceId)}>
              Subscribe
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
