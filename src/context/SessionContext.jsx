import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as auth from "../lib/auth";
import { getProfile, saveProfile, touchStreak } from "../lib/profileStore";
import { getProgress, saveProgress } from "../lib/progressStore";
import { computeEarnedBadges } from "../lib/gamification";
import { ADVANCED_MODULES } from "../data/advancedModules";
import { BEGINNER_MODULES } from "../data/beginnerModules";

const ALL_MODULES = [...BEGINNER_MODULES, ...ADVANCED_MODULES];
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [email, setEmail] = useState(() => auth.getSessionEmail());
  const [profile, setProfile] = useState(() => (email ? getProfile(email) : null));
  const [progress, setProgress] = useState(() => (email ? getProgress(email) : {}));

  useEffect(() => {
    if (email) {
      saveProfile(email, profile);
    }
  }, [email, profile]);

  useEffect(() => {
    if (email) {
      saveProgress(email, progress);
    }
  }, [email, progress]);

  // Keeps badges in sync whenever progress or streak changes — including
  // right after loading a session whose progress was pre-seeded (the demo
  // account ships with the Beginner track already complete).
  useEffect(() => {
    if (!email || !profile) return;
    const recomputed = computeEarnedBadges(progress, profile);
    const current = profile.badges || [];
    const changed =
      recomputed.length !== current.length || recomputed.some((id) => !current.includes(id));
    if (changed) {
      setProfile((prev) => ({ ...prev, badges: recomputed }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, progress, profile?.streakCount, profile?.scenariosPracticed]);

  function loadSession(newEmail) {
    setEmail(newEmail);
    setProfile(getProfile(newEmail));
    setProgress(getProgress(newEmail));
  }

  function signUp(name, emailInput, password) {
    const result = auth.signUp({ name, email: emailInput, password });
    if (result.ok) loadSession(result.email);
    return result;
  }

  function logIn(emailInput, password) {
    const result = auth.logIn({ email: emailInput, password });
    if (result.ok) loadSession(result.email);
    return result;
  }

  function startDemo() {
    const demoEmail = auth.startDemoSession();
    loadSession(demoEmail);
  }

  function logOut() {
    auth.logOut();
    setEmail(null);
    setProfile(null);
    setProgress({});
  }

  function completeOnboarding({ industry, level }) {
    setProfile((prev) => ({ ...prev, industry, level, onboarded: true }));
  }

  function updateName(name) {
    setProfile((prev) => ({ ...prev, name }));
  }

  function recomputeBadges(nextProfile, nextProgress) {
    const badges = computeEarnedBadges(nextProgress, nextProfile);
    return { ...nextProfile, badges };
  }

  function completeQuiz(moduleId, scorePct) {
    const mod = ALL_MODULES.find((m) => m.id === moduleId);
    setProgress((prevProgress) => {
      const existingBest = prevProgress[moduleId]?.bestScore || 0;
      const bestScore = Math.max(existingBest, scorePct);
      const pointsEarned = Math.round((mod.pointsAvailable || 0) * (bestScore / 100));
      const nextProgress = {
        ...prevProgress,
        [moduleId]: { completed: bestScore >= 70, bestScore, pointsEarned },
      };
      setProfile((prevProfile) => {
        const streaked = touchStreak(prevProfile);
        return recomputeBadges(streaked, nextProgress);
      });
      return nextProgress;
    });
  }

  function recordScenarioPractice() {
    setProfile((prev) => {
      const streaked = touchStreak(prev);
      const withCount = { ...streaked, scenariosPracticed: (streaked.scenariosPracticed || 0) + 1 };
      return recomputeBadges(withCount, progress);
    });
  }

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(email),
      email,
      profile,
      progress,
      signUp,
      logIn,
      logOut,
      startDemo,
      completeOnboarding,
      updateName,
      completeQuiz,
      recordScenarioPractice,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [email, profile, progress]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
