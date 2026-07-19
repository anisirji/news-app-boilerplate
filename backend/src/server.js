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
import { fetchGuardian } from "./guardian.js";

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

// Example authenticated route.
// requireAuth middleware verifies the JWT and puts the payload on req.user.
// Here we use req.user.userId to look up the full user record in the database.
app.get("/api/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ error: "user not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// --- News ------------------------------------------------------------------

app.get("/api/articles", async (req, res, next) => {
  try {
    const articles = await fetchGuardian({ pageSize: 12 });
    res.json({ articles });
  } catch (err) {
    next(err);
  }
});

// LLM-powered smart search — the "retrieve then rerank" pattern:
//   1. Fetch fresh articles from Guardian matching the query.
//   2. Send those articles + query to Gemini and ask it to pick the best few.
//   3. Return the LLM's picks with a short explanation.
app.post("/api/search", requireAuth, async (req, res, next) => {
  try {
    const { query } = req.body || {};
    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "query is required" });
    }
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY not set on server" });
    }

    // 1. Retrieve candidates from Guardian.
    const candidates = await fetchGuardian({ query, pageSize: 20 });
    if (candidates.length === 0) {
      return res.json({ query, explanation: "No articles found for that query.", matches: [] });
    }

    // 2. Ask Gemini to rerank.
    const catalog = candidates.map(({ id, title, summary, category }) => ({
      id,
      title,
      summary,
      category,
    }));

    const prompt = `You are the smart search for a news app. The user asked:

"${query}"

Here are the candidate articles (already keyword-matched) as JSON:
${JSON.stringify(catalog, null, 2)}

Return ONLY a JSON object (no markdown, no code fences) of the form:
{
  "matchIds": ["<id>", "<id>"],
  "explanation": "one short sentence explaining why these match"
}
Pick between 1 and 4 article ids that best match the user's intent. If nothing is a good match, return an empty matchIds array.`;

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

    const matches = candidates.filter((a) => parsed.matchIds?.includes(a.id));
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
