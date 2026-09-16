import React, { useMemo } from "react";
import { useSession } from "../context/SessionContext";
import { computeTotalPoints } from "../lib/gamification";

// There's no backend, so there's no way to see other real users' scores.
// This shows a handful of clearly-labeled sample reps alongside your real
// point total just so the leaderboard UI has something to rank against —
// it is NOT real data from other people.
const SAMPLE_REPS = [
  { name: "Jordan M.", points: 4200 },
  { name: "Sam K.", points: 3100 },
  { name: "Alex R.", points: 2200 },
  { name: "Taylor B.", points: 900 },
];

export default function Leaderboard() {
  const { profile, progress } = useSession();
  const myPoints = computeTotalPoints(progress);

  const rows = useMemo(() => {
    const combined = [
      ...SAMPLE_REPS.map((r) => ({ ...r, isYou: false })),
      { name: profile.name || "You", points: myPoints, isYou: true },
    ];
    return combined.sort((a, b) => b.points - a.points);
  }, [myPoints, profile.name]);

  return (
    <div className="leaderboard-screen">
      <h2>Leaderboard</h2>
      <p className="muted">
        Sample data — real leaderboards need a shared backend (e.g. Supabase) to compare real
        users. This is just to show how it'll look.
      </p>

      <div className="leaderboard-list">
        {rows.map((row, i) => (
          <div key={row.name} className={`leaderboard-row ${row.isYou ? "is-you" : ""}`}>
            <div className="leaderboard-rank">#{i + 1}</div>
            <div className="leaderboard-name">{row.name}</div>
            <div className="leaderboard-points">{row.points} pts</div>
          </div>
        ))}
      </div>
    </div>
  );
}
