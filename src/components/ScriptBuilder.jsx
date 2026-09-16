import React, { useState } from "react";
import { SCRIPT_CATEGORIES } from "../data/scriptBlocks";

export default function ScriptBuilder() {
  const [selections, setSelections] = useState(() =>
    Object.fromEntries(SCRIPT_CATEGORIES.map((cat) => [cat.id, 0]))
  );
  const [copied, setCopied] = useState(false);

  const script = SCRIPT_CATEGORIES.map((cat) => cat.options[selections[cat.id]]).join("\n\n");

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(script);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard API unavailable — the textarea below still lets them select + copy manually
    }
  }

  return (
    <div className="tool-screen">
      <h2>Script Builder</h2>
      <p className="muted">Mix and match lines from the curriculum's own frameworks into a script you can practice.</p>

      <div className="script-builder-grid">
        {SCRIPT_CATEGORIES.map((cat) => (
          <div key={cat.id} className="script-builder-field">
            <label>{cat.label}</label>
            <select
              value={selections[cat.id]}
              onChange={(e) => setSelections((s) => ({ ...s, [cat.id]: Number(e.target.value) }))}
            >
              {cat.options.map((opt, i) => (
                <option key={i} value={i}>
                  {opt.slice(0, 60)}
                  {opt.length > 60 ? "…" : ""}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="script-output">
        <h4>Your Script</h4>
        <textarea readOnly value={script} rows={6} />
        <button className="btn btn-primary" onClick={copyScript}>
          {copied ? "Copied!" : "Copy to Clipboard"}
        </button>
      </div>
    </div>
  );
}
