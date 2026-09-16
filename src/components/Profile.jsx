import React, { useState } from "react";
import { useSession } from "../context/SessionContext";
import { getRankForPoints, getNextRank } from "../data/ranks";
import { BADGES } from "../data/badges";
import { computeTotalPoints, isBeginnerTrackComplete, isAdvancedTrackComplete } from "../lib/gamification";
import { downloadCertificate } from "../lib/certificate";

export default function Profile() {
  const { profile, progress, updateName, logOut } = useSession();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  const totalPoints = computeTotalPoints(progress);
  const rank = getRankForPoints(totalPoints);
  const nextRank = getNextRank(totalPoints);
  const earnedBadgeIds = new Set(profile.badges || []);

  const beginnerDone = isBeginnerTrackComplete(progress);
  const advancedDone = isAdvancedTrackComplete(progress);

  return (
    <div className="profile-screen">
      <div className="profile-header">
        <div className="profile-avatar">{rank.icon}</div>
        <div>
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateName(nameDraft.trim() || profile.name);
                setEditingName(false);
              }}
              className="name-edit-form"
            >
              <input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} autoFocus />
              <button className="btn btn-primary" type="submit">
                Save
              </button>
            </form>
          ) : (
            <h2 onClick={() => setEditingName(true)} className="editable-name" title="Click to edit">
              {profile.name || "Set your name"} ✏️
            </h2>
          )}
          <p className="muted">
            {rank.name} · {totalPoints} pts
            {nextRank && <span> · {nextRank.minPoints - totalPoints} pts to {nextRank.name}</span>}
          </p>
        </div>
      </div>

      <div className="profile-section">
        <h3>Badges</h3>
        <div className="badge-grid">
          {BADGES.map((badge) => {
            const earned = earnedBadgeIds.has(badge.id);
            return (
              <div key={badge.id} className={`badge-tile ${earned ? "earned" : "locked"}`} title={badge.description}>
                <div className="badge-icon">{badge.icon}</div>
                <div className="badge-name">{badge.name}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="profile-section">
        <h3>Certificates</h3>
        <div className="cert-row">
          <div className="cert-card">
            <div>
              <strong>Beginner Automotive Sales</strong>
              <p className="muted small">{beginnerDone ? "Ready to download." : "Complete all Beginner modules to unlock."}</p>
            </div>
            <button
              className="btn btn-primary"
              disabled={!beginnerDone}
              onClick={() =>
                downloadCertificate({
                  name: profile.name || "Your Name",
                  trackLabel: "Beginner Automotive Sales Training",
                  fileName: "plug-pocket-closer-beginner-certificate.png",
                })
              }
            >
              Download
            </button>
          </div>
          <div className="cert-card">
            <div>
              <strong>Advanced Automotive Sales</strong>
              <p className="muted small">{advancedDone ? "Ready to download." : "Complete all Advanced modules to unlock."}</p>
            </div>
            <button
              className="btn btn-primary"
              disabled={!advancedDone}
              onClick={() =>
                downloadCertificate({
                  name: profile.name || "Your Name",
                  trackLabel: "Advanced Automotive Sales Training",
                  fileName: "plug-pocket-closer-advanced-certificate.png",
                })
              }
            >
              Download
            </button>
          </div>
        </div>
      </div>

      <div className="profile-section">
        <h3>Streak</h3>
        <p className="muted">
          {profile.streakCount > 0
            ? `${profile.streakCount} day${profile.streakCount === 1 ? "" : "s"} active in a row. Complete a quiz or drill today to keep it going.`
            : "No active streak yet — complete a quiz to start one."}
        </p>
      </div>

      <button className="btn btn-secondary" onClick={logOut}>
        Log Out
      </button>
    </div>
  );
}
