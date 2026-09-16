import React from "react";
import { useSession } from "../context/SessionContext";
import { RANKS, getRankForPoints } from "../data/ranks";
import { computeTotalPoints, TOTAL_POINTS_AVAILABLE } from "../lib/gamification";

export default function RanksScreen() {
  const { progress } = useSession();
  const totalPoints = computeTotalPoints(progress);
  const currentRank = getRankForPoints(totalPoints);

  return (
    <div className="ranks-screen">
      <h2>Ranks</h2>
      <p className="muted">
        Earn points by passing module quizzes. {totalPoints} / {TOTAL_POINTS_AVAILABLE} pts earned.
      </p>

      <div className="rank-list">
        {RANKS.map((rank) => {
          const isCurrent = rank.name === currentRank.name;
          const unlocked = totalPoints >= rank.minPoints;
          return (
            <div key={rank.name} className={`rank-row ${isCurrent ? "current" : ""} ${unlocked ? "unlocked" : "locked"}`}>
              <div className="rank-icon">{rank.icon}</div>
              <div className="rank-info">
                <div className="rank-name">{rank.name}</div>
                <div className="muted small">{rank.minPoints}+ pts</div>
              </div>
              {isCurrent && <div className="rank-badge">You are here</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
