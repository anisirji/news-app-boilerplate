# News App — Auth + API + LLM Smart Search

A tiny teaching boilerplate for building a full-stack app with authentication and an LLM-powered feature.

- **`backend/`** — Express server. All routes in one file ([`src/server.js`](backend/src/server.js)), all middleware in one file ([`src/middleware.js`](backend/src/middleware.js)). Postgres + Prisma for users. JWT auth. Gemini for smart search. Live news from The Guardian.
- **`frontend/`** — Next.js (App Router, JavaScript). Signup, login, news feed, profile page, LLM-powered smart search.

---

## Step-by-step setup

Follow every step in order. Anything in `<angle brackets>` should be replaced with your own value.

### Step 1 — Install prerequisites

You need:

- **Node.js 20 or newer** — check with `node --version`
- **A Postgres database.** Easiest option: create a free one at [neon.tech](https://neon.tech) (no card required) and copy the connection string. Or run locally with Docker:
  ```bash
  docker run --name news-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
  ```

### Step 2 — Get three free API keys

Sign up (all free, no credit card):

1. **Gemini** (for the LLM) → https://aistudio.google.com/app/apikey
2. **The Guardian** (for the news articles) → https://open-platform.theguardian.com/access/
3. **Postgres URL** — from your Neon dashboard (or `postgresql://postgres:postgres@localhost:5432/postgres` for local Docker)

Keep these three strings in a scratch pad — you'll paste them in Step 4.

### Step 3 — Clone the repo

```bash
git clone https://github.com/anisirji/news-app-boilerplate.git
cd news-app-boilerplate
```

### Step 4 — Configure the backend

```bash
cd backend
cp .env.example .env
```

Now open [`backend/.env`](backend/.env.example) in your editor and fill in the four values:

```env
DATABASE_URL="<your postgres connection string>"
JWT_SECRET="<any long random string>"
GEMINI_API_KEY="<from step 2>"
GUARDIAN_API_KEY="<from step 2>"
```

Tip: `JWT_SECRET` can be anything — try `openssl rand -hex 32` on macOS/Linux to generate one.

### Step 5 — Install backend dependencies and set up the database

Still inside `backend/`:

```bash
npm install
npm run db:push       # creates the User table in your Postgres
```

If `db:push` fails, your `DATABASE_URL` is wrong — go back to Step 4 and double-check it.

### Step 6 — Start the backend server

```bash
npm run dev
```

You should see:

```
Backend listening on http://localhost:4000
```

Leave this terminal running. Open a **new terminal** for the next step.

### Step 7 — Configure the frontend

```bash
cd frontend
cp .env.example .env.local
```

The default `NEXT_PUBLIC_API_URL=http://localhost:4000` is correct for local development — no edits needed.

### Step 8 — Install frontend dependencies and start it

```bash
npm install
npm run dev
```

You should see:

```
▲ Next.js 14.2.15
- Local: http://localhost:3000
```

### Step 9 — Try it out

Open **http://localhost:3000** in your browser:

1. You'll land on the **news feed** — the latest 12 articles from The Guardian.
2. Click **Sign up** — pick any email and password. You'll be logged in and redirected to Smart Search.
3. On the **Smart Search** page, ask a natural-language question like:
   - `anything about india`
   - `climate change news`
   - `latest AI developments`
   The backend fetches candidate articles from Guardian, then Gemini picks the 1–4 most relevant and explains why.
4. Click **Profile** — this hits the authenticated `/api/me` endpoint. You'll see your email, user id, and join date pulled from Postgres.

That's the full loop.

---

## Endpoints (backend)

| Method | Path                | Auth | Body                     | Returns                            |
| ------ | ------------------- | ---- | ------------------------ | ---------------------------------- |
| POST   | `/api/auth/signup`  | no   | `{ email, password }`    | `{ token, user }`                  |
| POST   | `/api/auth/login`   | no   | `{ email, password }`    | `{ token, user }`                  |
| GET    | `/api/me`           | yes  | —                        | `{ user }`                         |
| GET    | `/api/articles`     | no   | —                        | `{ articles }` (from Guardian)     |
| POST   | `/api/search`       | yes  | `{ query }`              | `{ matches, explanation, query }`  |

Authenticated endpoints expect: `Authorization: Bearer <jwt-token>`.

## Where things live

```
backend/
├── prisma/schema.prisma       # User model
├── src/
│   ├── server.js              # every route
│   ├── middleware.js          # requireAuth + errorHandler
│   └── guardian.js            # Guardian API helper
└── .env.example

frontend/
├── src/
│   ├── lib/api.js             # fetch wrapper that attaches the JWT
│   ├── components/
│   │   └── ArticleCard.jsx    # reused by feed + search results
│   └── app/
│       ├── layout.jsx         # nav bar
│       ├── page.jsx           # news feed
│       ├── login/page.jsx
│       ├── signup/page.jsx
│       ├── search/page.jsx    # smart search (LLM)
│       └── profile/page.jsx   # authenticated route demo
└── .env.example
```

## How smart search works (retrieve-then-rerank)

1. User types a query on `/search`.
2. Frontend calls `POST /api/search` with `{ query }` + the JWT.
3. Backend fetches ~20 candidate articles from The Guardian matching that keyword.
4. Backend sends those candidates + the original query to Gemini.
5. Gemini picks 1–4 best matches and returns their ids + a one-sentence explanation.
6. Backend returns the full article objects for those ids.

This is the same "retrieve then re-rank" pattern real RAG systems use — keyword search casts a wide net, the LLM does the smart filtering.

## Common gotchas

- **`/api/search` returns 500** — you forgot to set `GEMINI_API_KEY` or `GUARDIAN_API_KEY` in `backend/.env`.
- **CORS error in browser** — the backend allows `http://localhost:3000` only. If you changed the frontend port, update the `cors` config in [`server.js`](backend/src/server.js).
- **`db:push` hangs or fails** — your `DATABASE_URL` is unreachable. If you're using Neon, make sure `?sslmode=require` is on the URL.
- **Token expired** — JWTs last 7 days. Just log in again.
