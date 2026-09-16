import { readJSON, writeJSON } from "./storage";
import { DEMO_EMAIL } from "./auth";
import { BEGINNER_MODULES } from "../data/beginnerModules";

const PROGRESS_PREFIX = "ppc_progress_";

function seededDemoProgress() {
  const progress = {};
  // Demo account ships with the Beginner track already completed so the
  // certificate, badges, and rank features have something to show
  // immediately instead of requiring a fresh user to grind through 9
  // modules first.
  BEGINNER_MODULES.forEach((mod) => {
    if (!mod.hasQuiz) return;
    progress[mod.id] = {
      completed: true,
      bestScore: 90,
      pointsEarned: Math.round((mod.pointsAvailable || 0) * 0.9),
    };
  });
  return progress;
}

export function getProgress(email) {
  const existing = readJSON(PROGRESS_PREFIX + email, null);
  if (existing) return existing;
  return email === DEMO_EMAIL ? seededDemoProgress() : {};
}

export function saveProgress(email, progress) {
  writeJSON(PROGRESS_PREFIX + email, progress);
}
