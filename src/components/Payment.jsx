import React, { useState } from "react";
import { ACADEMY, PERFORMANCE_TIERS, PERFORMANCE_FEATURES, PERFORMANCE_SESSIONS_PER_REP_MONTH, quotePreview, formatUsd } from "../data/dealershipPlans";

export default function Payment() {
  const [tierId, setTierId] = useState("dealership");
  const [enrollments, setEnrollments] = useState("1");
  const quantity = enrollments === "" ? NaN : Number(enrollments);
  const valid = Number.isInteger(quantity) && quantity >= 0 && quantity <= 500;
  const quote = valid ? quotePreview({tierId: tierId || null, enrollments: quantity}) : null;

  return (
    <div className="tool-screen">
      <h2>Academy &amp; Performance</h2>
      <div className="notice-banner" role="status">
        Pre-launch plan preview. Prices and features are proposed; checkout and paid access are not enabled.
      </div>
      <div className="roleplay-panel">
        <h3>Pocket Closer Academy</h3>
        <p>Train new automotive sales professionals from beginner to advanced. Each trainee receives a separate {ACADEMY.accessDays}-day enrollment.</p>
        <div className="pricing-grid">
          <div className="pricing-card">
            <h3>Academy Enrollment</h3>
            <p className="plan-price">{formatUsd(ACADEMY.standardCents)} <span>per trainee</span></p>
            <ul>{ACADEMY.features.map(f=><li key={f}>{f}</li>)}</ul>
          </div>
          <div className="pricing-card">
            <h3>Performance Member Enrollment</h3>
            <p className="plan-price">{formatUsd(ACADEMY.performanceMemberCents)} <span>per trainee</span></p>
            <p className="muted">Discounted training rate for dealerships with an active Performance license.</p>
            <ul>{ACADEMY.features.map(f=><li key={f}>{f}</li>)}</ul>
          </div>
        </div>
      </div>
      <div className="roleplay-panel">
        <h3>Pocket Closer Performance</h3>
        <p>Continue developing your team after graduation. Each location licenses a capacity of active salespeople, with reusable seats when team members change.</p>
        <p className="muted">Proposed fair-use allowance: {PERFORMANCE_SESSIONS_PER_REP_MONTH} completed text roleplays per licensed salesperson each month.</p>
        <div className="pricing-grid">
          {PERFORMANCE_TIERS.map(tier=><div key={tier.id} className={"pricing-card"+(tierId===tier.id?" plan-selected":"")}>
            <h3>{tier.name}</h3>
            <p className="plan-price">{formatUsd(tier.monthlyCents)} <span>/ month</span></p>
            <p>Up to {tier.capacity} active salespeople</p>
            <ul>{PERFORMANCE_FEATURES.map(f=><li key={f}>{f}</li>)}</ul>
            <button type="button" className={"btn "+(tierId===tier.id?"btn-primary":"btn-secondary")} aria-pressed={tierId===tier.id} onClick={()=>setTierId(tier.id)}>
              {tierId===tier.id?"Selected for estimate":"Estimate this plan"}
            </button>
          </div>)}
        </div>
        <p className="muted">Dealer groups and teams above 75 seats: custom quote, not included in this estimator.</p>
      </div>
      <div className="roleplay-panel" aria-label="Dealership cost estimate">
        <h3>Plan Estimate</h3>
        <div className="script-builder-field">
          <label htmlFor="performance-tier">Performance license</label>
          <select id="performance-tier" value={tierId} onChange={e=>setTierId(e.target.value)}>
            <option value="">Academy only (no monthly license)</option>
            {PERFORMANCE_TIERS.map(tier=><option key={tier.id} value={tier.id}>{tier.name} — {tier.capacity} seats</option>)}
          </select>
        </div>
        <div className="script-builder-field">
          <label htmlFor="academy-enrollments">New Academy trainees</label>
          <input id="academy-enrollments" type="number" min="0" max="500" step="1" value={enrollments} aria-invalid={!valid} onChange={e=>setEnrollments(e.target.value)}/>
        </div>
        {!quote?<p role="alert">Enter a whole number from 0 to 500.</p>:<div aria-live="polite" className="plan-estimate">
          <div><span>One-time training ({quote.enrollments} × {formatUsd(quote.enrollmentUnitCents)})</span><strong>{formatUsd(quote.trainingCents)}</strong></div>
          <div><span>Recurring monthly license</span><strong>{formatUsd(quote.monthlyCents)}</strong></div>
          <div className="plan-total"><span>Estimated initial total</span><strong>{formatUsd(quote.initialCents)}</strong></div>
          <p className="muted">Training access is separate from the ongoing license; graduation doesn't cancel a dealership membership. This estimate is not an order or a charge.</p>
        </div>}
      </div>
    </div>
  );
}
