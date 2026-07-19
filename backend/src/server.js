// Main server file — all routes live here.
//
// Endpoints:
//   POST /api/auth/signup   { email, password }        -> { token, user }
//   POST /api/auth/login    { email, password }        -> { token, user }
//   GET  /api/me            (auth)                     -> { user }
//   GET  /api/articles                                 -> { articles }
//   POST /api/search        (auth) { query }           -> { matches, explanation }

import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { requireAuth, errorHandler } from "./middleware.js";
import { ARTICLES } from "./articles.js";

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const prisma = new PrismaClient();
const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// --- Auth ------------------------------------------------------------------

app.post("/api/auth/signup", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: "email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, passwordHash } });

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    next(err);
  }
});

// Example protected endpoint — returns the decoded JWT payload.
app.get("/api/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// --- News ------------------------------------------------------------------

app.get("/api/articles", (req, res) => {
  res.json({ articles: ARTICLES });
});

// LLM-powered smart search. Sends the article catalog + user query to Gemini
// and asks it to return the ids of the best-matching articles.
app.post("/api/search", requireAuth, async (req, res, next) => {
  try {
    const { query } = req.body || {};
    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "query is required" });
    }
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY not set on server" });
    }

    const catalog = ARTICLES.map(({ id, title, summary, category }) => ({
      id,
      title,
      summary,
      category,
    }));

    const prompt = `You are the smart search for a news app. The user asked:

"${query}"

Here are the available articles as JSON:
${JSON.stringify(catalog, null, 2)}

Return ONLY a JSON object (no markdown, no code fences) of the form:
{
  "matchIds": ["a1", "a3"],
  "explanation": "one short sentence explaining why these match"
}
Pick between 1 and 4 article ids that best match the user's intent. If nothing matches, return an empty matchIds array with a short explanation.`;

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();

    // Gemini sometimes wraps JSON in ```json ... ``` even when told not to.
    const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return res.status(502).json({ error: "LLM returned non-JSON output", raw });
    }

    const matches = ARTICLES.filter((a) => parsed.matchIds?.includes(a.id));
    res.json({ query, explanation: parsed.explanation, matches });
  } catch (err) {
    next(err);
  }
});

// --- Boot ------------------------------------------------------------------

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
