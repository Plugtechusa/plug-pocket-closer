import React, { useMemo, useState } from "react";
import { BEGINNER_MODULES } from "../data/beginnerModules";
import { ADVANCED_MODULES } from "../data/advancedModules";
import { useSession } from "../context/SessionContext";

const SCENARIO_MODULES = [...BEGINNER_MODULES, ...ADVANCED_MODULES].filter((m) => m.hasRoleplay);

export default function LiveSimulator() {
  const { recordScenarioPractice } = useSession();
  const [moduleId, setModuleId] = useState(SCENARIO_MODULES[0].id);
  const [response, setResponse] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [checked, setChecked] = useState({});
  const [markedPracticed, setMarkedPracticed] = useState(false);

  const mod = useMemo(() => SCENARIO_MODULES.find((m) => m.id === moduleId), [moduleId]);
  const scenario = mod.roleplayScenario;

  function selectModule(id) {
    setModuleId(id);
    setResponse("");
    setRevealed(false);
    setChecked({});
    setMarkedPracticed(false);
  }

  function toggleCriterion(i) {
    setChecked((c) => ({ ...c, [i]: !c[i] }));
  }

  function markPracticed() {
    if (markedPracticed) return;
    recordScenarioPractice();
    setMarkedPracticed(true);
  }

  const metCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="tool-screen">
      <h2>Live Simulator</h2>
      <p className="muted">
        Self-practice mode: type how you'd handle the scenario, then check yourself against the
        module's success criteria. This is a guided practice tool, not a live AI conversation —
        that requires a connected AI backend, which isn't set up yet.
      </p>

      <div className="script-builder-field">
        <label>Scenario</label>
        <select value={moduleId} onChange={(e) => selectModule(Number(e.target.value))}>
          {SCENARIO_MODULES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </div>

      <div className="roleplay-panel">
        <h3>{scenario.title}</h3>
        <p className="roleplay-setup">{scenario.setup}</p>
        <div className="roleplay-section">
          <h4>Prospect Personality</h4>
          <p>{scenario.prospectPersonality}</p>
        </div>
      </div>

      <div className="script-output">
        <h4>What would you say?</h4>
        <textarea
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          rows={5}
          placeholder="Type your approach to this scenario..."
        />
        {!revealed && (
          <button className="btn btn-primary" onClick={() => setRevealed(true)} disabled={!response.trim()}>
            Check Against Success Criteria
          </button>
        )}
      </div>

      {revealed && (
        <div className="roleplay-panel">
          <h4>Self-Check: Did your response hit these?</h4>
          <div className="checklist">
            {scenario.successCriteria.map((c, i) => (
              <label key={i} className="checklist-item">
                <input type="checkbox" checked={!!checked[i]} onChange={() => toggleCriterion(i)} />
                <span>{c}</span>
              </label>
            ))}
          </div>
          <p className="muted">
            {metCount} / {scenario.successCriteria.length} criteria checked off
          </p>
          <button className="btn btn-primary" onClick={markPracticed} disabled={markedPracticed}>
            {markedPracticed ? "Logged as Practiced ✓" : "Mark Scenario as Practiced"}
          </button>
        </div>
      )}
    </div>
  );
}
