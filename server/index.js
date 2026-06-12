import "dotenv/config";
import express from "express";
import cors from "cors";
import pg from "pg";
import OpenAI from "openai";

const app = express();
const port = process.env.PORT || 5174;
const pool = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : null;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const adminGuard = (req, res, next) => {
  if (!process.env.ADMIN_TOKEN || req.headers.authorization === `Bearer ${process.env.ADMIN_TOKEN}`) return next();
  return res.status(401).json({ error: "Admin token required" });
};

const memory = {
  questions: [],
  leaderboard: [
    { name: "Thandi", score: 2480, accuracy: 94, hallucinationsCaught: 12, period: "daily" },
    { name: "Musa", score: 2110, accuracy: 88, hallucinationsCaught: 9, period: "daily" },
    { name: "Priya", score: 1860, accuracy: 82, hallucinationsCaught: 7, period: "weekly" }
  ]
};

async function query(text, params = []) {
  if (!pool) return null;
  const result = await pool.query(text, params);
  return result.rows;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: Boolean(pool), openai: Boolean(openai) });
});

app.get("/api/questions", async (req, res) => {
  const { mode, difficulty } = req.query;
  if (!pool) return res.json(memory.questions);
  const rows = await query(
    `select * from questions
     where ($1::text is null or mode = $1)
       and ($2::text is null or difficulty = $2)
     order by created_at desc`,
    [mode || null, difficulty || null]
  );
  res.json(rows);
});

app.post("/api/admin/questions", adminGuard, async (req, res) => {
  const q = req.body;
  if (!pool) {
    memory.questions.unshift({ ...q, id: crypto.randomUUID(), created_at: new Date().toISOString() });
    return res.status(201).json(memory.questions[0]);
  }
  const rows = await query(
    `insert into questions
      (mode, difficulty, category, prompt, answer_type, choices, correct_answer, explanation, ai_correct_answer, ai_wrong_variations)
     values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10::jsonb)
     returning *`,
    [
      q.mode,
      q.difficulty,
      q.category,
      q.prompt,
      q.answer_type,
      JSON.stringify(q.choices || []),
      q.correct_answer,
      q.explanation,
      q.ai_correct_answer || q.correct_answer,
      JSON.stringify(q.ai_wrong_variations || [])
    ]
  );
  res.status(201).json(rows[0]);
});

app.put("/api/admin/questions/:id", adminGuard, async (req, res) => {
  const q = req.body;
  if (!pool) {
    memory.questions = memory.questions.map((item) => (item.id === req.params.id ? { ...item, ...q } : item));
    return res.json(memory.questions.find((item) => item.id === req.params.id));
  }
  const rows = await query(
    `update questions set
      mode=$1, difficulty=$2, category=$3, prompt=$4, answer_type=$5, choices=$6::jsonb,
      correct_answer=$7, explanation=$8, ai_correct_answer=$9, ai_wrong_variations=$10::jsonb, updated_at=now()
     where id=$11 returning *`,
    [
      q.mode,
      q.difficulty,
      q.category,
      q.prompt,
      q.answer_type,
      JSON.stringify(q.choices || []),
      q.correct_answer,
      q.explanation,
      q.ai_correct_answer || q.correct_answer,
      JSON.stringify(q.ai_wrong_variations || []),
      req.params.id
    ]
  );
  res.json(rows[0]);
});

app.delete("/api/admin/questions/:id", adminGuard, async (req, res) => {
  if (!pool) {
    memory.questions = memory.questions.filter((q) => q.id !== req.params.id);
    return res.status(204).end();
  }
  await query("delete from questions where id=$1", [req.params.id]);
  res.status(204).end();
});

app.get("/api/leaderboard", async (req, res) => {
  const period = req.query.period || "daily";
  if (!pool) return res.json(memory.leaderboard.filter((row) => row.period === period || period === "all_time"));
  const rows = await query(
    `select coalesce(u.name, 'Guest') as name, le.score, le.accuracy,
            le.hallucinations_caught as "hallucinationsCaught"
     from leaderboard_entries le
     left join users u on u.id = le.user_id
     where le.period = $1
     order by le.score desc
     limit 50`,
    [period]
  );
  res.json(rows);
});

app.post("/api/admin/generate-question", adminGuard, async (req, res) => {
  if (!openai) return res.status(503).json({ error: "Set OPENAI_API_KEY to enable generation." });
  const { category = "IFRS", difficulty = "medium", mode = "Professional Mode" } = req.body;
  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    input: `Create one accounting game question as JSON with keys: mode, difficulty, category, prompt, answer_type, choices, correct_answer, explanation, ai_correct_answer, ai_wrong_variations, confidence. Category: ${category}. Difficulty: ${difficulty}. Mode: ${mode}. Make the wrong variations plausible and confidently phrased.`
  });
  const text = response.output_text.replace(/^```json|```$/g, "").trim();
  res.json(JSON.parse(text));
});

app.listen(port, () => {
  console.log(`Accountant vs AI API listening on http://127.0.0.1:${port}`);
});
