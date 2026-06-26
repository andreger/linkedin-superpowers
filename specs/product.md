# Product Specification

## Overview

LinkedIn Superpowers is a **local-only personal project**. It runs on the developer's machine and is not deployed to production.

The application is a single **Next.js** app with **SQLite** for persistence. Keep the stack and architecture simple—no separate API server, no message queues, and no authentication.

```bash
npm run dev
```

The app is available at:

```text
http://localhost:27080
```

---

## Technology Stack

| Layer        | Choice     |
| ------------ | ---------- |
| Framework    | Next.js    |
| Language     | TypeScript |
| Database     | SQLite     |
| Auth         | None       |

Do **not** use NestJS or other backend frameworks. Server actions, route handlers, and other Next.js APIs are sufficient.

---

## Project Structure

```text
project/
├── app/                    # Next.js app router
├── modules/
│   └── slides-generator/   # First module
├── lib/                    # Shared utilities (db, etc.)
├── data/                   # SQLite database file (gitignored)
├── .env.example
└── README.md
```

Additional features live under `modules/` as they are built.

---

## Modules

The app is organized around **modules**. Each module owns its UI, server logic, and database tables (or clearly scoped data).

### Slides Generator (current module)

Responsibilities:

- Presentation creation UI
- Presentation history
- Outline and slide generation
- Google Slides integration
- AI integration for content generation

### Future modules

Other modules will be added later. Shared code (database client, UI primitives, config) stays in `lib/` and top-level `app/` layout. Modules should remain loosely coupled so new ones can be added without restructuring the app.

---

## Database

SQLite stores application data locally.

Responsibilities:

- Store presentations
- Store slide metadata
- Module-specific tables as needed

The database file lives under `data/` (or similar) and is excluded from version control. No PostgreSQL, Redis, or external database services.

---

## Presentation Generation

Generation can run inline or via simple background handling within the Next.js process. Avoid Redis, BullMQ, or separate worker containers unless complexity clearly warrants it later.

Workflow:

```text
User creates presentation
           │
           ▼
Generate outline
           │
           ▼
Generate slides
           │
           ▼
Create Google Slides
           │
           ▼
Presentation marked as completed
```

---

## Environment Variables

```env
# App
PORT=27080

# AI
OPENAI_API_KEY=

# Google Slides
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=
```

No `JWT_SECRET`, `DATABASE_URL` for Postgres, or `REDIS_URL`—SQLite uses a local file path configured in code or a simple env var such as `DATABASE_PATH=./data/app.db`.

---

## Local Development

```bash
git clone <repository>
cp .env.example .env
npm install
npm run dev
```

Open:

```text
http://localhost:27080
```

---

## Implementation Guidelines

1. **Single app** — One Next.js project; no monorepo split between frontend and API unless clearly needed later.
2. **Port 27080** — Dev and local run scripts must bind to port `27080`.
3. **SQLite only** — Use a lightweight ORM or query layer (e.g. Drizzle, better-sqlite3) as appropriate; avoid over-engineering.
4. **No authentication** — The app assumes a single local user; do not add login, sessions, or user tables unless requirements change.
5. **Module-first** — Implement Slides Generator under `modules/slides-generator/`; design so future modules follow the same pattern.
6. **Local only** — No Docker requirement, no production deployment targets, no multi-container orchestration.
