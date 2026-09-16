import React, { useState } from "react";
import { OBJECTIONS } from "../data/objections";

export default function ObjectionCrusher() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const item = OBJECTIONS[index];
  const answered = selected !== null;

  function choose(i) {
    if (answered) return;
    setSelected(i);
    if (i === item.correct) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= OBJECTIONS.length) {
      setDone(true);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <div className="tool-screen">
        <h2>Objection Crusher</h2>
        <div className="quiz-results">
          <div className="results-badge pass">
            {score}/{OBJECTIONS.length}
          </div>
          <h3>Drill Complete</h3>
          <button className="btn btn-primary" onClick={restart}>
            Run It Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tool-screen">
      <h2>Objection Crusher</h2>
      <p className="muted">Pick the best response using Acknowledge → Clarify → Reframe.</p>

      <div className="quiz">
        <div className="quiz-progress">
          Objection {index + 1} of {OBJECTIONS.length} · Score: {score}
        </div>
        <h3 className="quiz-question">"{item.objection}"</h3>
        <div className="quiz-options">
          {item.options.map((opt, i) => {
            let cls = "quiz-option";
            if (answered) {
              if (i === item.correct) cls += " correct";
              else if (i === selected) cls += " incorrect";
            }
            return (
              <button key={i} className={cls} disabled={answered} onClick={() => choose(i)}>
                {opt}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="quiz-feedback">
            <p className="quiz-explanation">{item.explanation}</p>
            <button className="btn btn-primary" onClick={next}>
              {index + 1 >= OBJECTIONS.length ? "See Results" : "Next Objection"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
