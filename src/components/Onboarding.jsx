import React, { useState } from "react";
import { useSession } from "../context/SessionContext";

export default function Onboarding() {
  const { completeOnboarding, profile } = useSession();
  const [industry, setIndustry] = useState(profile?.industry || "Automotive");
  const [level, setLevel] = useState(profile?.level || "beginner");

  return (
    <div className="onboarding-screen">
      <h2>Let's set up your training</h2>
      <p className="muted">This tunes which track we start you on. You can switch anytime from the dashboard.</p>

      <div className="onboarding-section">
        <h4>Industry</h4>
        <div className="choice-row">
          <button className={industry === "Automotive" ? "choice active" : "choice"} onClick={() => setIndustry("Automotive")}>
            🚗 Automotive
          </button>
        </div>
        <p className="muted small">More industries are planned — Automotive is the only curriculum built so far.</p>
      </div>

      <div className="onboarding-section">
        <h4>Experience Level</h4>
        <div className="choice-row">
          <button className={level === "beginner" ? "choice active" : "choice"} onClick={() => setLevel("beginner")}>
            🌱 New to sales — start with Beginner
          </button>
          <button className={level === "advanced" ? "choice active" : "choice"} onClick={() => setLevel("advanced")}>
            🚀 Experienced — start with Advanced
          </button>
        </div>
      </div>

      <button className="btn btn-primary btn-lg" onClick={() => completeOnboarding({ industry, level })}>
        Start Training
      </button>
    </div>
  );
}
