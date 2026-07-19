# News App — Auth + API + LLM Smart Search

A tiny teaching boilerplate. Two folders:

- **`backend/`** — Express server. All routes in one file (`src/server.js`), all middleware in one file (`src/middleware.js`). Postgres + Prisma for users. JWT auth. Gemini for smart search.
- **`frontend/`** — Next.js (App Router, JavaScript). Login, signup, news list, LLM-powered smart search.

## Prereqs

- Node.js 20+
- A running Postgres (locally or hosted). If you have Docker: `docker run --name news-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres`
- A free Gemini API key from https://aistudio.google.com/app/apikey

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit .env — set DATABASE_URL, JWT_SECRET, GEMINI_API_KEY
npm install
npm run db:push    # creates the User table in Postgres
npm run dev        # starts on http://localhost:4000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev        # starts on http://localhost:3000
```

Open http://localhost:3000, sign up, then try the Smart Search page.

## Endpoints (backend)

| Method | Path                | Auth | Body                     | Returns                            |
| ------ | ------------------- | ---- | ------------------------ | ---------------------------------- |
| POST   | `/api/auth/signup`  | no   | `{ email, password }`    | `{ token, user }`                  |
| POST   | `/api/auth/login`   | no   | `{ email, password }`    | `{ token, user }`                  |
| GET    | `/api/me`           | yes  | —                        | `{ user }`                         |
| GET    | `/api/articles`     | no   | —                        | `{ articles }`                     |
| POST   | `/api/search`       | yes  | `{ query }`              | `{ matches, explanation, query }` |

Protected endpoints expect: `Authorization: Bearer <token>`.

## Where things live

```
backend/
├── prisma/schema.prisma       # User model
├── src/
│   ├── server.js              # all routes
│   ├── middleware.js          # requireAuth + errorHandler
│   └── articles.js            # hardcoded news catalog
└── .env.example

frontend/
├── src/
│   ├── lib/api.js             # fetch wrapper that attaches the JWT
│   └── app/
│       ├── layout.jsx         # nav bar
│       ├── page.jsx           # news list
│       ├── login/page.jsx
│       ├── signup/page.jsx
│       └── search/page.jsx    # smart search (calls LLM)
└── .env.example
```

## How smart search works

1. User types a plain-English query on `/search`.
2. Frontend `POST /api/search` with `{ query }` and the JWT.
3. Backend builds a prompt containing the query + the full article catalog and sends it to Gemini.
4. Gemini returns JSON with `matchIds` + a short explanation.
5. Backend maps ids back to full articles and returns them.

That's the whole "AI feature" — just prompt engineering over a fixed dataset.
