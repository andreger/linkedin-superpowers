# LinkedIn Superpowers

Local-only personal tools for LinkedIn content creation. Runs as a single Next.js app with SQLite.

## Stack

- **Next.js** (App Router, TypeScript)
- **SQLite** via Drizzle ORM + better-sqlite3
- **OpenAI** for outline and slide generation
- **Google Slides API** for export

No authentication, no separate API server.

## Getting started

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:27080](http://localhost:27080).

## Docker

```bash
cp .env.example .env
docker compose up --build
```

The app is available at [http://localhost:27080](http://localhost:27080). SQLite data is persisted in `./data`. The container runs as your host user (`UID`/`GID`) so the bind-mounted database stays writable.

## Environment variables

| Variable | Description |
|----------|-------------|
| `PORT` | App port (default `27080`) |
| `DATABASE_PATH` | SQLite file path (default `./data/app.db`) |
| `OPENAI_API_KEY` | OpenAI API key for content generation |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | OAuth callback (`http://localhost:27080/api/google/callback`) |

## Google Slides setup

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Google Slides API**.
3. Create OAuth 2.0 credentials (Web application).
4. Add `http://localhost:27080/api/google/callback` as an authorized redirect URI.
5. Copy client ID and secret into `.env`.

## Modules

### Slides Generator

Create LinkedIn-style carousel presentations:

1. Enter title, topic, and optional context
2. AI generates an outline and slide content
3. Export to Google Slides

Route: `/modules/slides-generator`

Additional modules can be added under `modules/` as the project grows.

## Project structure

```text
app/                          # Next.js routes
modules/slides-generator/     # Slides Generator module
lib/                          # Shared utilities (db, openai)
data/                         # SQLite database (gitignored)
specs/                        # Product specification
```
