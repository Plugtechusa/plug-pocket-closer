import React, { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BEGINNER_MODULES } from "./data/beginnerModules";
import { ADVANCED_MODULES } from "./data/advancedModules";
import { SessionProvider, useSession } from "./context/SessionContext";
import AuthScreens from "./components/AuthScreens";
import Onboarding from "./components/Onboarding";
import Profile from "./components/Profile";
import RanksScreen from "./components/RanksScreen";
import Leaderboard from "./components/Leaderboard";
import ObjectionCrusher from "./components/ObjectionCrusher";
import ScriptBuilder from "./components/ScriptBuilder";
import {ProspectingLessons} from "./performance/ProspectingCenter";
import LiveSimulator from "./components/LiveSimulator";
import Payment from "./components/Payment";
import PlatformOwner from "./components/PlatformOwner";
import DealerSignup from "./components/DealerSignup";
import {startDealerDemo,restoreStandardDemo} from "./performance/demo";
import PerformanceWorkspace from "./components/PerformanceWorkspace";
import {signOutPerformance} from "./performance/api";
import "./App.css";

const ALL_MODULES = [...BEGINNER_MODULES, ...ADVANCED_MODULES];

function Landing({ onEnter, onPerformance,onDealer,onJoin,onOwner }) {
  return (
    <div className="landing">
      <div className="landing-hero">
        <div className="landing-badge">PLUG MEDIA GROUP</div>
        <h1>
          PLUG: <span className="accent">Pocket Closer</span>
        </h1>
        <p className="landing-sub">
          AI-powered automotive sales training. 19 modules. Beginner to
          Advanced. Learn the frameworks elite closers use — then practice
          them.
        </p>
        <div className="landing-dealer-actions"><button className="btn btn-primary btn-lg" onClick={onDealer}>Register My Dealership</button><button className="btn btn-secondary btn-lg" onClick={onJoin}>Join My Dealership</button><button className="btn btn-secondary btn-lg" onClick={onPerformance}>Sign In</button></div>
        <div className="landing-demo-actions"><button className="btn btn-secondary" onClick={onEnter}>Start Training</button><button className="btn btn-secondary" onClick={onPerformance}>Dealership Performance</button></div>
        <button className="owner-link" onClick={onOwner}>Platform owner</button>
        <div className="landing-stats">
          <div>
            <strong>{ALL_MODULES.length}</strong>
            <span>Modules</span>
          </div>
          <div>
            <strong>
              {ALL_MODULES.reduce((sum, m) => sum + (m.pointsAvailable || 0), 0)}
            </strong>
            <span>Points Available</span>
          </div>
          <div>
            <strong>2</strong>
            <span>Tracks</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ mod, progress, onSelect }) {
  const state = progress[mod.id];
  const completed = !!state?.completed;
  const best = state?.bestScore;
  return (
    <button className={`module-card ${completed ? "is-complete" : ""}`} onClick={() => onSelect(mod.id)}>
      <div className="module-card-icon">{mod.icon}</div>
      <div className="module-card-body">
        <div className="module-card-subtitle">{mod.subtitle}</div>
        <div className="module-card-title">{mod.title}</div>
        <div className="module-card-meta">
          {mod.pointsAvailable > 0 && <span>{mod.pointsAvailable} pts</span>}
          {mod.hasQuiz && <span>Quiz</span>}
          {mod.hasRoleplay && <span>Roleplay</span>}
        </div>
      </div>
      {completed && (
        <div className="module-card-check" title={`Best score: ${best}%`}>
          ✓
        </div>
      )}
    </button>
  );
}

function Dashboard({ onSelectModule }) {
  const { progress, profile } = useSession();
  const [track, setTrack] = useState(profile.level === "advanced" ? "advanced" : "beginner");
  const modules = track === "beginner" ? BEGINNER_MODULES : ADVANCED_MODULES;

  const totalPoints = ALL_MODULES.reduce((sum, m) => sum + (m.pointsAvailable || 0), 0);
  const earnedPoints = Object.values(progress).reduce((sum, p) => sum + (p.pointsEarned || 0), 0);
  const completedCount = Object.values(progress).filter((p) => p.completed).length;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Your Training</h2>
          <p className="muted">Pick up where you left off, or start a new module.</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-pill">
            <strong>{earnedPoints}</strong> / {totalPoints} pts
          </div>
          <div className="stat-pill">
            <strong>{completedCount}</strong> / {ALL_MODULES.length} complete
          </div>
        </div>
      </div>

      <div className="tabs">
        <button className={track === "beginner" ? "tab active" : "tab"} onClick={() => setTrack("beginner")}>
          Beginner Track
        </button>
        <button className={track === "advanced" ? "tab active" : "tab"} onClick={() => setTrack("advanced")}>
          Advanced Track
        </button>
      </div>

      <div className="module-grid">
        {modules.map((mod) => (
          <ModuleCard key={mod.id} mod={mod} progress={progress} onSelect={onSelectModule} />
        ))}
      </div>
    </div>
  );
}

function Quiz({ mod, onFinish }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);

  const questions = mod.quiz || [];
  const question = questions[index];
  const isLast = index === questions.length - 1;

  function submitAnswer() {
    if (selected === null) return;
    const isCorrect = selected === question.correct;
    const nextAnswers = [...answers, { id: question.id, isCorrect }];
    setAnswers(nextAnswers);
  }

  function next() {
    if (isLast) {
      const correctCount = answers.filter((a) => a.isCorrect).length;
      const scorePct = Math.round((correctCount / questions.length) * 100);
      onFinish(scorePct);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
  }

  const answered = answers.length === index + 1;

  return (
    <div className="quiz">
      <div className="quiz-progress">
        Question {index + 1} of {questions.length}
      </div>
      <h3 className="quiz-question">{question.question}</h3>
      <div className="quiz-options">
        {question.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrectOpt = i === question.correct;
          let cls = "quiz-option";
          if (answered) {
            if (isCorrectOpt) cls += " correct";
            else if (isSelected) cls += " incorrect";
          } else if (isSelected) {
            cls += " selected";
          }
          return (
            <button
              key={i}
              className={cls}
              disabled={answered}
              onClick={() => setSelected(i)}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {!answered && (
        <button className="btn btn-primary" disabled={selected === null} onClick={submitAnswer}>
          Submit Answer
        </button>
      )}

      {answered && (
        <div className="quiz-feedback">
          <p className={selected === question.correct ? "feedback-correct" : "feedback-incorrect"}>
            {selected === question.correct ? "Correct!" : "Not quite."}
          </p>
          <p className="quiz-explanation">{question.explanation}</p>
          <button className="btn btn-primary" onClick={next}>
            {isLast ? "See Results" : "Next Question"}
          </button>
        </div>
      )}
    </div>
  );
}

function QuizResults({ mod, scorePct, onBackToModule, onBackToDashboard }) {
  const pointsEarned = Math.round((mod.pointsAvailable || 0) * (scorePct / 100));
  const passed = scorePct >= 70;
  return (
    <div className="quiz-results">
      <div className={`results-badge ${passed ? "pass" : "retry"}`}>{scorePct}%</div>
      <h3>{passed ? "Module Complete!" : "Keep Practicing"}</h3>
      <p className="muted">
        You earned <strong>{pointsEarned}</strong> of {mod.pointsAvailable} points available.
      </p>
      {!passed && <p className="muted">Score 70% or higher to mark this module complete.</p>}
      <div className="results-actions">
        <button className="btn btn-secondary" onClick={onBackToModule}>
          Review Lesson
        </button>
        <button className="btn btn-primary" onClick={onBackToDashboard}>
          Back to Modules
        </button>
      </div>
    </div>
  );
}

function RoleplayPanel({ scenario }) {
  return (
    <div className="roleplay-panel">
      <h3>{scenario.title}</h3>
      <p className="roleplay-setup">{scenario.setup}</p>
      <div className="roleplay-section">
        <h4>Prospect Personality</h4>
        <p>{scenario.prospectPersonality}</p>
      </div>
      <div className="roleplay-section">
        <h4>Success Criteria</h4>
        <ul>
          {scenario.successCriteria.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      </div>
      <p className="roleplay-note">
        For a scored self-practice version of this scenario, try the Live Simulator tool.
      </p>
    </div>
  );
}

function ModuleView({ mod, onBack }) {
  const { completeQuiz } = useSession();
  const [view, setView] = useState("lesson"); // lesson | quiz | results | roleplay
  const [lastScore, setLastScore] = useState(null);

  function handleQuizFinish(scorePct) {
    setLastScore(scorePct);
    completeQuiz(mod.id, scorePct);
    setView("results");
  }

  return (
    <div className="module-view">
      <button className="back-link" onClick={onBack}>
        ← Back to modules
      </button>

      <div className="module-view-header">
        <div className="module-view-icon">{mod.icon}</div>
        <div>
          <div className="module-card-subtitle">{mod.subtitle}</div>
          <h2>{mod.title}</h2>
        </div>
      </div>

      {view === "lesson" && (
        <>
          <div className="lesson-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{mod.lesson}</ReactMarkdown>
          </div>
          <div className="module-actions">
            {mod.hasQuiz && (
              <button className="btn btn-primary" onClick={() => setView("quiz")}>
                Take Quiz ({mod.pointsAvailable} pts)
              </button>
            )}
            {mod.hasRoleplay && (
              <button className="btn btn-secondary" onClick={() => setView("roleplay")}>
                View Roleplay Scenario
              </button>
            )}
          </div>
        </>
      )}

      {view === "roleplay" && (
        <>
          <RoleplayPanel scenario={mod.roleplayScenario} />
          <div className="module-actions">
            <button className="btn btn-secondary" onClick={() => setView("lesson")}>
              Back to Lesson
            </button>
            {mod.hasQuiz && (
              <button className="btn btn-primary" onClick={() => setView("quiz")}>
                Take Quiz
              </button>
            )}
          </div>
        </>
      )}

      {view === "quiz" && <Quiz mod={mod} onFinish={handleQuizFinish} />}

      {view === "results" && (
        <QuizResults
          mod={mod}
          scorePct={lastScore}
          onBackToModule={() => setView("lesson")}
          onBackToDashboard={onBack}
        />
      )}
    </div>
  );
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Modules" },
  { id: "performance", label: "Performance" },
  { id: "objections", label: "Objection Crusher" },
  { id: "scriptbuilder", label: "Script Builder" },
  { id: "prospecting", label: "Prospecting" },
  { id: "simulator", label: "Live Simulator" },
  { id: "ranks", label: "Ranks" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "payment", label: "Plans" },
  { id: "profile", label: "Profile" },
];

function AuthenticatedApp() {
  const { profile } = useSession();
  const [screen, setScreen] = useState("dashboard");
  const [activeModuleId, setActiveModuleId] = useState(null);

  const activeModule = useMemo(
    () => ALL_MODULES.find((m) => m.id === activeModuleId) || null,
    [activeModuleId]
  );

  if (!profile.onboarded) {
    return <Onboarding />;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-logo" onClick={() => setScreen("dashboard")}>
          🔑 PLUG <span className="accent">Pocket Closer</span>
        </div>
        <nav className="app-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${screen === item.id ? "active" : ""}`}
              onClick={() => setScreen(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {screen === "dashboard" && (
          <Dashboard
            onSelectModule={(id) => {
              setActiveModuleId(id);
              setScreen("module");
            }}
          />
        )}
        {screen === "module" && activeModule && (
          <ModuleView mod={activeModule} onBack={() => setScreen("dashboard")} />
        )}
        {screen === "performance" && <PerformanceWorkspace />}
        {screen === "objections" && <ObjectionCrusher />}
        {screen === "scriptbuilder" && <ScriptBuilder />}
        {screen === "prospecting" && <div className="perf-stack"><ProspectingLessons/><ScriptBuilder marketing/></div>}
        {screen === "simulator" && <LiveSimulator />}
        {screen === "ranks" && <RanksScreen />}
        {screen === "leaderboard" && <Leaderboard />}
        {screen === "payment" && <Payment />}
        {screen === "profile" && <Profile />}
      </main>

      <footer className="app-footer">
        <span>PLUG: Pocket Closer — PLUG Media Group</span>
      </footer>
    </div>
  );
}

function Gate() {
  const { isAuthenticated } = useSession();
  const [wantsOwner,setWantsOwner]=useState(()=>new URLSearchParams(window.location.search).get("owner")==="1");
  const [wantsAuth, setWantsAuth] = useState(false);
  const [wantsPerformance, setWantsPerformance] = useState(()=>new URLSearchParams(window.location.search).get("verified")!=="dealer"&&(new URLSearchParams(window.location.search).has("verified")||new URLSearchParams(window.location.search).has("checkout")));
  const [wantsDealer,setWantsDealer]=useState(()=>new URLSearchParams(window.location.search).get("verified")==="dealer"),[signupDemo,setSignupDemo]=useState(false),[join,setJoin]=useState(false);
  const shell=(content,onBack,label="Back to Pocket Closer")=><div className="app-shell"><header className="app-header"><div className="app-logo">🔑 PLUG <span className="accent">Pocket Closer</span></div><button className="btn btn-secondary" onClick={onBack}>{label}</button></header><main className="app-main">{content}</main></div>;
  if(wantsOwner)return shell(<PlatformOwner/>,()=>{void signOutPerformance();setWantsOwner(false);window.history.replaceState(null,"",window.location.pathname)});
  if(wantsDealer)return shell(<DealerSignup initialVerified={new URLSearchParams(window.location.search).get("verified")==="dealer"} onBack={()=>{void signOutPerformance();setWantsDealer(false);window.history.replaceState(null,"",window.location.pathname)}} onAccount={()=>{setWantsDealer(false);setJoin(false);setWantsPerformance(true);window.history.replaceState(null,"",window.location.pathname)}} onDemoWorkspace={r=>{startDealerDemo(r);setWantsDealer(false);setSignupDemo(true)}}/>,()=>{void signOutPerformance();setWantsDealer(false);window.history.replaceState(null,"",window.location.pathname)});
  if(signupDemo)return shell(<PerformanceWorkspace initialMode="demo"/>,()=>{restoreStandardDemo();setSignupDemo(false)});
  if (wantsPerformance) return <div className="app-shell"><header className="app-header"><div className="app-logo">🔑 PLUG <span className="accent">Pocket Closer</span></div><button className="btn btn-secondary" onClick={()=>{void signOutPerformance();setWantsPerformance(false);}}>Back to Academy</button></header><main className="app-main"><PerformanceWorkspace initialMode="verified" initialAuthForm={join?"signup":"login"} /></main></div>;

  if (isAuthenticated) return <AuthenticatedApp />;
  if (wantsAuth) return <AuthScreens onVerified={()=>setWantsPerformance(true)} />;
  return <Landing onOwner={()=>setWantsOwner(true)} onEnter={() => setWantsAuth(true)} onDealer={()=>setWantsDealer(true)} onJoin={()=>{setJoin(true);setWantsPerformance(true)}} onPerformance={() => {setJoin(false);setWantsPerformance(true)}} />;
}

export default function App() {
  return (
    <SessionProvider>
      <Gate />
    </SessionProvider>
  );
}
