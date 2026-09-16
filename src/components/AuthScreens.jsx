import React, { useState } from "react";
import { useSession } from "../context/SessionContext";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../lib/auth";

export default function AuthScreens() {
  const { signUp, logIn, startDemo } = useSession();
  const [mode, setMode] = useState("signup"); // signup | login
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const result = mode === "signup" ? signUp(name, email, password) : logIn(email, password);
    if (!result.ok) setError(result.error);
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <h2>{mode === "signup" ? "Create your account" : "Welcome back"}</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "signup" && (
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <div className="auth-error">{error}</div>}
          <button type="submit" className="btn btn-primary">
            {mode === "signup" ? "Sign Up" : "Log In"}
          </button>
        </form>

        <button
          className="link-btn"
          onClick={() => {
            setError("");
            setMode(mode === "signup" ? "login" : "signup");
          }}
        >
          {mode === "signup" ? "Already have an account? Log in" : "New here? Create an account"}
        </button>

        <div className="auth-divider">or</div>

        <button className="btn btn-secondary" onClick={startDemo}>
          Try Demo
        </button>
        <p className="muted auth-demo-hint">
          Demo login: {DEMO_EMAIL} / {DEMO_PASSWORD}
        </p>

        <p className="auth-disclaimer">
          Accounts are stored locally in this browser only — there's no real
          backend yet, so don't reuse a real password here.
        </p>
      </div>
    </div>
  );
}
