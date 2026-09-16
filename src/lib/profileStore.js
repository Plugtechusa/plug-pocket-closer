import { readJSON, writeJSON } from "./storage";
import { DEMO_EMAIL } from "./auth";

const PROFILE_PREFIX = "ppc_profile_";

export function defaultProfile(name) {
  return {
    name: name || "",
    industry: null, // e.g. "Automotive"
    level: null, // "beginner" | "advanced"
    onboarded: false,
    streakCount: 0,
    lastActiveDate: null, // ISO date string (yyyy-mm-dd)
    badges: [],
    scenariosPracticed: 0,
  };
}

export function getProfile(email) {
  const profile = readJSON(PROFILE_PREFIX + email, null);
  if (profile) return profile;

  if (email === DEMO_EMAIL) {
    return {
      ...defaultProfile("Demo User"),
      industry: "Automotive",
      level: "beginner",
      onboarded: true,
    };
  }
  return defaultProfile();
}

export function saveProfile(email, profile) {
  writeJSON(PROFILE_PREFIX + email, profile);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(aISO, bISO) {
  const a = new Date(aISO + "T00:00:00");
  const b = new Date(bISO + "T00:00:00");
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

// Call whenever the user does something that should count toward a daily
// streak (completing a quiz, practicing a scenario). Safe to call multiple
// times per day — only the first call each day changes anything.
export function touchStreak(profile) {
  const today = todayISO();
  if (profile.lastActiveDate === today) return profile;

  let streakCount = 1;
  if (profile.lastActiveDate) {
    const gap = daysBetween(profile.lastActiveDate, today);
    if (gap === 1) streakCount = profile.streakCount + 1;
  }
  return { ...profile, streakCount, lastActiveDate: today };
}
