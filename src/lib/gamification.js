import { BEGINNER_MODULES } from "../data/beginnerModules";
import { ADVANCED_MODULES } from "../data/advancedModules";

const SCORED_BEGINNER = BEGINNER_MODULES.filter((m) => m.hasQuiz);
const SCORED_ADVANCED = ADVANCED_MODULES.filter((m) => m.hasQuiz);
const ALL_SCORED = [...SCORED_BEGINNER, ...SCORED_ADVANCED];

export const TOTAL_POINTS_AVAILABLE = ALL_SCORED.reduce((sum, m) => sum + m.pointsAvailable, 0);

export function computeTotalPoints(progress) {
  return Object.values(progress).reduce((sum, p) => sum + (p.pointsEarned || 0), 0);
}

export function computeCompletedCount(progress) {
  return Object.values(progress).filter((p) => p.completed).length;
}

function allComplete(modules, progress) {
  return modules.every((m) => progress[m.id]?.completed);
}

// Returns the full, up-to-date set of badge ids this profile+progress has
// earned. Idempotent — safe to recompute on every render.
export function computeEarnedBadges(progress, profile) {
  const earned = new Set(profile.badges || []);

  if (computeCompletedCount(progress) >= 1) earned.add("first_module");
  if (allComplete(SCORED_BEGINNER, progress)) earned.add("beginner_certified");
  if (allComplete(SCORED_ADVANCED, progress)) earned.add("advanced_certified");
  if (allComplete(ALL_SCORED, progress)) earned.add("master_closer");
  if (Object.values(progress).some((p) => p.bestScore === 100)) earned.add("perfect_score");
  if ((profile.streakCount || 0) >= 3) earned.add("on_fire");
  if ((profile.streakCount || 0) >= 7) earned.add("unstoppable");
  if ((profile.scenariosPracticed || 0) >= 5) earned.add("roleplay_rookie");

  return Array.from(earned);
}

export function isBeginnerTrackComplete(progress) {
  return allComplete(SCORED_BEGINNER, progress);
}

export function isAdvancedTrackComplete(progress) {
  return allComplete(SCORED_ADVANCED, progress);
}
