// ─── MOCK / LOCAL-ONLY AUTH ────────────────────────────────────────────────
// There is no backend yet. Accounts, sessions, and passwords all live in
// this browser's localStorage — nothing is sent anywhere, nothing is
// hashed, and nothing here is safe to treat as real authentication.
// This exists so the rest of the app (onboarding, profile, gamification)
// has a "current user" to key data off of during development.
//
// To make this real: swap this module for Supabase Auth (or similar) and
// keep the same function names/shapes so the rest of the app doesn't need
// to change — sign up, log in, log out, get the current session.

import { readJSON, writeJSON, removeKey } from "./storage";

const USERS_KEY = "ppc_users";
const SESSION_KEY = "ppc_session";

export const DEMO_EMAIL = "demo@plugpocketcloser.com";
export const DEMO_PASSWORD = "PLUGdemo2026";

function getUsers() {
  return readJSON(USERS_KEY, {});
}

function saveUsers(users) {
  writeJSON(USERS_KEY, users);
}

export function getSessionEmail() {
  const session = readJSON(SESSION_KEY, null);
  return session?.email || null;
}

function setSessionEmail(email) {
  writeJSON(SESSION_KEY, { email });
}

export function logOut() {
  removeKey(SESSION_KEY);
}

export function signUp({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  if (users[normalizedEmail]) {
    return { ok: false, error: "An account with that email already exists." };
  }
  if (!name.trim() || !normalizedEmail || password.length < 6) {
    return { ok: false, error: "Please enter a name, valid email, and a password of at least 6 characters." };
  }
  users[normalizedEmail] = {
    name: name.trim(),
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
  };
  saveUsers(users);
  setSessionEmail(normalizedEmail);
  return { ok: true, email: normalizedEmail };
}

export function logIn({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  const user = users[normalizedEmail];
  if (!user || user.password !== password) {
    return { ok: false, error: "Incorrect email or password." };
  }
  setSessionEmail(normalizedEmail);
  return { ok: true, email: normalizedEmail };
}

export function getUser(email) {
  const users = getUsers();
  return users[email] || null;
}

// Ensures the demo account exists so "Try Demo" always works, then logs
// into it. Seeding demo progress/profile happens in progressStore/profileStore.
export function startDemoSession() {
  const users = getUsers();
  if (!users[DEMO_EMAIL]) {
    users[DEMO_EMAIL] = {
      name: "Demo User",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      createdAt: new Date().toISOString(),
    };
    saveUsers(users);
  }
  setSessionEmail(DEMO_EMAIL);
  return DEMO_EMAIL;
}
