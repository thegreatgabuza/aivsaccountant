import React, { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  BarChart3,
  BrainCircuit,
  Clock3,
  Download,
  FileUp,
  Gauge,
  Medal,
  Play,
  Plus,
  QrCode,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  Zap
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import logoUrl from "./assets/logo.png";
import { achievements, questionBank } from "./questions";

const modes = [
  { name: "Quick Challenge", questions: 10, seconds: 60, note: "Fast scoring sprint" },
  { name: "Hallucination Hunt", questions: 10, seconds: 120, note: "Every AI answer is wrong" },
  { name: "Graduate Mode", questions: 8, seconds: 180, note: "Core accounting basics" },
  { name: "Professional Mode", questions: 8, seconds: 240, note: "IFRS and advanced topics" },
  { name: "Financial Analyst Mode", questions: 8, seconds: 180, note: "Ratios, valuation, decisions" },
  { name: "Event Mode", questions: 12, seconds: 180, note: "Conference leaderboard" }
];

const difficultyRules = {
  easy: 0.8,
  medium: 0.6,
  hard: 0.5
};

const seedLeaders = {
  daily: [
    ["Thandi", 2480, 94, 12],
    ["Musa", 2110, 88, 9],
    ["Ava", 1940, 84, 8]
  ],
  weekly: [
    ["Priya", 8940, 91, 38],
    ["Daniel", 7810, 86, 31],
    ["Neo", 7260, 81, 29]
  ],
  all_time: [
    ["Human Ledger", 26840, 93, 118],
    ["Audit Ace", 24610, 90, 104],
    ["Ratio Rider", 22180, 87, 97]
  ]
};

function pickQuestions(modeName) {
  if (modeName === "Quick Challenge" || modeName === "Event Mode") return [...questionBank].sort(() => Math.random() - 0.5);
  const pool = questionBank.filter((q) => q.mode === modeName || modeName === "Hallucination Hunt");
  return (pool.length ? pool : questionBank).sort(() => Math.random() - 0.5);
}

function makeAiResponse(question, difficulty, forceWrong = false) {
  const shouldBeCorrect = !forceWrong && Math.random() < difficultyRules[difficulty];
  const confidence = shouldBeCorrect
    ? Math.floor(88 + Math.random() * 11)
    : Math.random() > 0.7
      ? 99.9
      : Math.floor(89 + Math.random() * 10);
  const answer = shouldBeCorrect
    ? question.aiRight
    : question.aiWrong[Math.floor(Math.random() * question.aiWrong.length)];
  return { answer, confidence, isCorrect: shouldBeCorrect };
}

function multiplierFor(streak) {
  if (streak >= 9) return 5;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

function App() {
  const [view, setView] = useState("game");
  const [mode, setMode] = useState(modes[0]);
  const [difficulty, setDifficulty] = useState("medium");
  const [playerName, setPlayerName] = useState("Guest Analyst");
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [ai, setAi] = useState(null);
  const [decision, setDecision] = useState("");
  const [playerAnswer, setPlayerAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [caught, setCaught] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [leaderPeriod, setLeaderPeriod] = useState("daily");
  const [customQuestions, setCustomQuestions] = useState([]);
  const [generated, setGenerated] = useState(null);

  const current = questions[index];
  const progress = running ? Math.min(100, (answered / mode.questions) * 100) : 0;
  const accuracy = answered ? Math.round((correct / answered) * 100) : 100;
  const leaderRows = useMemo(() => seedLeaders[leaderPeriod].map((row, i) => ({ rank: i + 1, name: row[0], score: row[1], accuracy: row[2], caught: row[3] })), [leaderPeriod]);
  const unlocked = achievements.filter((a) => (a.code === "junior_auditor" && score >= 1000) || (a.code === "ai_slayer" && caught >= 10) || (a.code === "trust_but_verify" && caught >= 25) || (a.code === "human_judgment" && difficulty === "hard" && score > 0));

  useEffect(() => {
    if (!running || result) return;
    const tick = setInterval(() => {
      setTimeLeft((value) => {
        if (value <= 1) {
          clearInterval(tick);
          finishGame();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [running, result]);

  function startGame(nextMode = mode) {
    const selected = pickQuestions(nextMode.name).concat(customQuestions).slice(0, nextMode.questions);
    const playable = selected.length ? selected : questionBank;
    const firstAi = makeAiResponse(playable[0], difficulty, nextMode.name === "Hallucination Hunt");
    setMode(nextMode);
    setQuestions(playable);
    setIndex(0);
    setAi(firstAi);
    setDecision("");
    setPlayerAnswer("");
    setResult(null);
    setRunning(true);
    setTimeLeft(nextMode.seconds);
    setScore(0);
    setStreak(0);
    setCaught(0);
    setAnswered(0);
    setCorrect(0);
  }

  function submit() {
    if (!current || !decision) return;
    const trustedCorrectly = decision === "trust" && ai.isCorrect;
    const challengedCorrectly = decision === "challenge" && !ai.isCorrect && playerAnswer === current.correctAnswer;
    const challengeWrongButCaught = decision === "challenge" && !ai.isCorrect;
    const isCorrect = trustedCorrectly || challengedCorrectly;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const mult = multiplierFor(nextStreak);
    let base = 0;
    if (trustedCorrectly) base += 100;
    if (challengeWrongButCaught) base += 150;
    if (challengedCorrectly) base += 50;
    const points = Math.round((base + Math.max(0, timeLeft)) * mult);
    setResult({
      isCorrect,
      points,
      mult,
      title: isCorrect ? "Judgment accepted" : "Audit adjustment required",
      aiVerdict: ai.isCorrect ? "The AI was right." : "The AI hallucinated.",
      note: current.explanation
    });
    setScore((value) => value + points);
    setStreak(nextStreak);
    setAnswered((value) => value + 1);
    setCorrect((value) => value + (isCorrect ? 1 : 0));
    if (challengeWrongButCaught) setCaught((value) => value + 1);
  }

  function nextQuestion() {
    if (index + 1 >= Math.min(mode.questions, questions.length)) return finishGame();
    const next = index + 1;
    setIndex(next);
    setAi(makeAiResponse(questions[next], difficulty, mode.name === "Hallucination Hunt"));
    setDecision("");
    setPlayerAnswer("");
    setResult(null);
  }

  function finishGame() {
    setRunning(false);
    setResult(null);
    setView("leaderboard");
  }

  function addAdminQuestion(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const q = {
      id: `admin-${Date.now()}`,
      mode: form.get("mode"),
      difficulty: form.get("difficulty"),
      category: form.get("category"),
      prompt: form.get("prompt"),
      correctAnswer: form.get("answer"),
      choices: String(form.get("choices")).split(",").map((x) => x.trim()).filter(Boolean),
      explanation: form.get("explanation"),
      aiRight: `I am 96% confident the answer is ${form.get("answer")}.`,
      aiWrong: String(form.get("wrong")).split("|").map((x) => x.trim()).filter(Boolean)
    };
    setCustomQuestions((items) => [q, ...items]);
    event.currentTarget.reset();
  }

  function importCsv(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      const rows = text.split(/\r?\n/).slice(1).filter(Boolean).map((line, idx) => {
        const [prompt, answer, explanation, category = "Imported"] = line.split(",");
        return {
          id: `csv-${Date.now()}-${idx}`,
          mode: "Graduate Mode",
          difficulty: "medium",
          category,
          prompt,
          correctAnswer: answer,
          choices: [answer, "None of the above"],
          explanation,
          aiRight: `I am 95% confident the answer is ${answer}.`,
          aiWrong: [`I am 97% confident the answer is not ${answer}.`]
        };
      });
      setCustomQuestions((items) => [...rows, ...items]);
    });
  }

  function fakeGenerate() {
    setGenerated({
      prompt: "A company has revenue of R4m, gross profit of R1.6m and operating expenses of R900k. What is operating profit?",
      correctAnswer: "R700,000",
      explanation: "Operating profit is gross profit less operating expenses: R1.6m - R900k = R700k.",
      aiWrong: "I am 98% confident operating profit is R3.1m because expenses are deducted from revenue."
    });
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><img src={logoUrl} alt="Logo" style={{ width: '100%', height: '100%', borderRadius: 8, objectFit: 'cover' }} /></div>
          <div>
            <strong>Accountant vs AI</strong>
            <span>Trust is earned. Confidence is cheap.</span>
          </div>
        </div>
        <nav>
          {["game", "leaderboard", "event"].map((item) => (
            <button className={view === item ? "active" : ""} onClick={() => setView(item)} key={item}>{item}</button>
          ))}
        </nav>
      </header>

      {view === "game" && (
        <main className="game-grid">
          <section className="hero-panel glass">
            <div className="mode-strip">
              {modes.map((item) => (
                <button key={item.name} className={mode.name === item.name ? "selected" : ""} onClick={() => setMode(item)}>
                  <span>{item.name}</span>
                  <small>{item.note}</small>
                </button>
              ))}
            </div>
            <div className="hero-copy">
              <p className="eyebrow">Competitive accounting analysis</p>
              <h1>Beat a confident AI at its own numbers game.</h1>
              <div className="setup-row">
                <input value={playerName} onChange={(e) => setPlayerName(e.target.value)} aria-label="Player name" />
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  <option value="easy">Easy AI: 80% right</option>
                  <option value="medium">Medium AI: 60% right</option>
                  <option value="hard">Hard AI: 50% right</option>
                </select>
                <button className="primary" onClick={() => startGame()}><Play size={18} /> Start</button>
              </div>
            </div>
          </section>

          <aside className="stats glass">
            <Metric icon={<Clock3 />} label="Timer" value={`${timeLeft}s`} />
            <Metric icon={<Zap />} label="Score" value={score.toLocaleString()} />
            <Metric icon={<Target />} label="Streak" value={`${streak}x`} />
            <Metric icon={<ShieldAlert />} label="Caught" value={caught} />
          </aside>

          <section className="question-card glass">
            <div className="progress"><span style={{ width: `${progress}%` }} /></div>
            {!running ? (
              <div className="empty-state">
                <Gauge size={52} />
                <h2>Ready for the audit sprint?</h2>
                <p>Choose a mode, set the AI difficulty, and decide when the machine deserves trust.</p>
              </div>
            ) : (
              <>
                <div className="question-head">
                  <div>
                    <span className="pill">{current.category}</span>
                    <h2>{current.prompt}</h2>
                  </div>
                  <strong>{index + 1}/{Math.min(mode.questions, questions.length)}</strong>
                </div>

                <div className="ai-card">
                  <div><Sparkles size={20} /> AI Assistant</div>
                  <p>{ai.answer}</p>
                  <span>{ai.confidence}% confidence</span>
                </div>

                <div className="decision-row">
                  <button className={decision === "trust" ? "decision selected" : "decision"} onClick={() => setDecision("trust")}>Trust AI</button>
                  <button className={decision === "challenge" ? "decision danger selected" : "decision danger"} onClick={() => setDecision("challenge")}>Challenge AI</button>
                </div>

                {decision === "challenge" && (
                  <div className="answer-grid">
                    {current.choices.map((choice) => (
                      <button key={choice} className={playerAnswer === choice ? "answer selected" : "answer"} onClick={() => setPlayerAnswer(choice)}>{choice}</button>
                    ))}
                  </div>
                )}

                {!result ? (
                  <button className="submit" disabled={!decision || (decision === "challenge" && !playerAnswer)} onClick={submit}>Submit judgment</button>
                ) : (
                  <div className={result.isCorrect ? "result good" : "result bad"}>
                    <div>
                      <strong>{result.title}</strong>
                      <span>+{result.points} points · {result.mult}x multiplier</span>
                    </div>
                    <p>{result.aiVerdict} Correct answer: <b>{current.correctAnswer}</b></p>
                    <p>{result.note}</p>
                    <button onClick={nextQuestion}>Next question</button>
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="badges glass">
            <h3>Achievements</h3>
            {achievements.map((badge) => (
              <div className={unlocked.includes(badge) ? "badge unlocked" : "badge"} key={badge.code}>
                <Medal size={18} />
                <div><strong>{badge.name}</strong><span>{badge.description}</span></div>
              </div>
            ))}
          </aside>
        </main>
      )}

      {view === "leaderboard" && (
        <Leaderboard period={leaderPeriod} setPeriod={setLeaderPeriod} rows={leaderRows} playerName={playerName} score={score} accuracy={accuracy} caught={caught} />
      )}

      {view === "admin" && (
        <Admin addAdminQuestion={addAdminQuestion} importCsv={importCsv} fakeGenerate={fakeGenerate} generated={generated} customQuestions={customQuestions} />
      )}

      {view === "event" && (
        <EventMode rows={leaderRows} start={() => startGame(modes.find((m) => m.name === "Event Mode"))} />
      )}
    </div>
  );
}

function Metric({ icon, label, value }) {
  return <div className="metric">{icon}<span>{label}</span><strong>{value}</strong></div>;
}

function Leaderboard({ period, setPeriod, rows, playerName, score, accuracy, caught }) {
  const merged = score ? [{ rank: 0, name: playerName, score, accuracy, caught }, ...rows] : rows;
  return (
    <main className="panel-page">
      <section className="wide-card glass">
        <div className="section-title">
          <div><p className="eyebrow">Leaderboard</p><h1>Rankings that refresh the room.</h1></div>
          <div className="tabs">
            {["daily", "weekly", "all_time"].map((p) => <button className={period === p ? "active" : ""} onClick={() => setPeriod(p)} key={p}>{p.replace("_", " ")}</button>)}
          </div>
        </div>
        <div className="leader-table">
          <div className="table-row head"><span>Rank</span><span>Name</span><span>Score</span><span>Accuracy</span><span>Caught</span></div>
          {merged.map((row, i) => (
            <div className="table-row" key={`${row.name}-${i}`}>
              <span><Trophy size={16} /> {i + 1}</span><span>{row.name}</span><strong>{row.score.toLocaleString()}</strong><span>{row.accuracy}%</span><span>{row.caught}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Admin({ addAdminQuestion, importCsv, fakeGenerate, generated, customQuestions }) {
  return (
    <main className="admin-grid">
      <section className="glass admin-card">
        <p className="eyebrow">Secure admin</p>
        <h1>Question operations</h1>
        <form onSubmit={addAdminQuestion}>
          <input name="prompt" placeholder="Question" required />
          <div className="form-row">
            <input name="answer" placeholder="Correct answer" required />
            <input name="category" placeholder="Category" required />
          </div>
          <div className="form-row">
            <select name="mode" defaultValue="Graduate Mode"><option>Graduate Mode</option><option>Professional Mode</option><option>Financial Analyst Mode</option></select>
            <select name="difficulty" defaultValue="medium"><option value="easy">easy</option><option value="medium">medium</option><option value="hard">hard</option></select>
          </div>
          <input name="choices" placeholder="Choices, comma separated" />
          <textarea name="explanation" placeholder="Explanation" required />
          <textarea name="wrong" placeholder="AI wrong-answer variations, separate with |" required />
          <button className="primary"><Plus size={18} /> Add question</button>
        </form>
      </section>
      <section className="glass admin-card">
        <p className="eyebrow">AI generation</p>
        <h1>OpenAI-assisted drafts</h1>
        <button className="primary" onClick={fakeGenerate}><Sparkles size={18} /> Generate sample</button>
        {generated && <div className="generated"><strong>{generated.prompt}</strong><span>{generated.correctAnswer}</span><p>{generated.explanation}</p><p>{generated.aiWrong}</p></div>}
        <label className="upload"><FileUp size={18} /> Upload CSV<input type="file" accept=".csv" onChange={importCsv} /></label>
        <div className="analytics">
          <Metric icon={<BarChart3 />} label="Custom questions" value={customQuestions.length} />
          <Metric icon={<BadgeCheck />} label="Admin auth" value="Token" />
        </div>
      </section>
    </main>
  );
}

function EventMode({ rows, start }) {
  const url = "https://acountantvsai.vercel.app/";
  return (
    <main className="event-grid">
      <section className="glass event-hero">
        <div>
          <p className="eyebrow">Conference mode</p>
          <h1>Three minutes. No signup. Big-screen leaderboard.</h1>
          <button className="primary" onClick={start}><Play size={18} /> Start event challenge</button>
        </div>
        <div className="qr-wrap"><QRCodeSVG value={url} size={156} /><span>Scan to join</span></div>
      </section>
      <section className="glass wide-card">
        <div className="section-title"><h2>Live rankings</h2><button><Download size={16} /> Export winners</button></div>
        <div className="leader-table live">
          {rows.map((row) => <div className="table-row" key={row.name}><span>{row.rank}</span><strong>{row.name}</strong><span>{row.score}</span><span>{row.accuracy}%</span><span>{row.caught} caught</span></div>)}
        </div>
      </section>
    </main>
  );
}

export default App;
