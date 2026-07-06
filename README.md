# Usama Ishfaq — Portfolio Dungeon

A developer portfolio reimagined as a small roguelike/dungeon-crawler. Instead of
scrolling a static page, visitors explore **The Nexus** hub, walk through doors into
themed rooms (About, Experience, Skills, Projects, Contact), and clear a short trial
in each room to **unlock the real work behind it** — case studies, skills, and story.
An LLM-powered **ARCHITECT** narrates the run and reacts to how you play, and a
leaderboard with async **ghost races** lets visitors compare runs.

The game is the portfolio. Every trial cleared reveals genuine content, and all of
that content is also exposed through accessible, SEO-friendly fallback routes.

## Highlights

- **Game-first navigation** — a Phaser 3 canvas world with tile movement, collision,
  camera framing, interactable doors, chests, a shrine, and a boss.
- **Trials unlock content** — five mini-game patterns (Type Sprint, Bug Hunt,
  Sequence, Quiz, Stack Match) gate the case studies for each section/project.
- **AI narrator** — a server-side, OpenAI-compatible LLM route generates in-character
  taunts, hints, and summaries. It is async, debounced, and rate-limited, and falls
  back to deterministic lines when no key is set or the provider fails.
- **Leaderboard + ghost race** — Supabase Postgres persistence with a full in-memory
  fallback so the game works with zero backend configured.
- **Accessible & discoverable** — a visually hidden text version, JSON-LD structured
  data, per-section fallback routes, sitemap, robots, and a dynamic Open Graph image.
- **Runs fully offline** — every external dependency degrades gracefully. `npm run dev`
  with no `.env.local` gives a complete, playable experience.

## Tech Stack

| Concern            | Choice                                             |
| ------------------ | -------------------------------------------------- |
| Framework          | Next.js (App Router) + TypeScript                  |
| Game runtime       | Phaser 3 (canvas)                                  |
| UI overlay         | React components layered over the canvas           |
| State              | Zustand (`persist` + `subscribeWithSelector`)      |
| Styling            | Tailwind CSS + CSS variables                       |
| Persistence        | Supabase Postgres (in-memory fallback for local)   |
| AI narrator        | Next.js route handler → any OpenAI-compatible API  |
| Hosting            | Vercel (app) + Supabase (database)                 |

## Getting Started

Requires Node.js 18.18+ (Node 20+ recommended).

```bash
npm install
npm run dev
```

Open the printed URL (defaults to http://localhost:3000; may fall back to 3001 if the
port is taken). No environment variables are required — the narrator uses fallback
lines and the leaderboard uses an in-memory store until you configure them.

### Scripts

| Command             | Description                                   |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Start the Next.js dev server                  |
| `npm run build`     | Production build                              |
| `npm run start`     | Serve the production build                    |
| `npm run lint`      | ESLint over the project                       |
| `npm run typecheck` | TypeScript check with no emit                 |

## Environment Variables

Copy `.env.example` to `.env.local` and fill in only what you want to enable. Each
feature is optional and degrades gracefully when its variables are absent.

- **AI narrator (server-only):** `NARRATOR_API_KEY`, `NARRATOR_API_BASE_URL`,
  `NARRATOR_MODEL`, `NARRATOR_RATE_LIMIT_PER_MIN`. Works with any OpenAI-compatible
  chat completions endpoint (OpenAI, Groq, OpenRouter, Together, local Ollama shim).
  Keys stay on the server; the client only ever sends compact gameplay summaries.
- **Supabase (leaderboard + ghosts):** `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` (safe for the browser, public reads), and
  `SUPABASE_SERVICE_ROLE_KEY` (server-only, validated writes).
- **Site:** `NEXT_PUBLIC_SITE_URL` for canonical URLs, sitemap, and OG metadata.

To enable the leaderboard, run the migration in `supabase/migrations/` against your
Supabase project. Without it, scores are held in an in-memory store for the session.

## Project Structure

```
src/
  app/                      # Next.js App Router
    page.tsx                # Game shell + accessible summary + JSON-LD
    layout.tsx              # Metadata, fonts, global styles
    about|skills|contact/   # Accessible fallback routes
    projects/[slug]/        # Per-project case-study fallback routes
    api/
      narrator/route.ts     # Server-side LLM proxy (rate-limited)
      leaderboard/route.ts  # Score submit + fetch
      ghosts/route.ts       # Ghost checkpoint fetch
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/
    game/                   # GameShell, HUD, dialogs, modals, menus, narrator/audio
    challenges/             # The five mini-game components + scoring
    content/                # Presentational portfolio content (reused by fallbacks)
    system/                 # Icons, CRT overlay, hooks, accessible summary, JSON-LD
  content/                  # Typed portfolio data: profile, experience, skills,
                            # projects, challenges, rooms
  game/                     # Phaser: scenes, systems (input/textures), theme, scoring
  state/gameStore.ts        # Central Zustand store
  lib/                      # supabase clients, leaderboard repo/client, llm, rateLimit
  styles/globals.css        # Tailwind layers + theme + reduced-motion rules
supabase/migrations/        # Leaderboard schema + RLS
legacy/                     # Original static HTML/CSS/JS portfolio (reference only)
```

## Gameplay

- **Move:** `WASD` or arrow keys. **Interact:** `E` or `Space`. **Pause:** `Esc`.
  Touch devices get an on-screen D-pad and interact button.
- Start in **The Nexus**. Talk to the ARCHITECT, then step through a door into a room.
- Each room's guardian issues a **trial**. Clear it to unlock that section's real
  case study. You can flee a trial without penalty, or skip straight to the accessible
  text version at any time.
- Clear the guarded sections and exit through **Contact** to finish a run, then submit
  your time/score to the Hall of Records and race a ghost of a previous run.

## Accessibility & SEO

- A visually hidden, server-rendered text version of the entire portfolio doubles as a
  skip-to-content target and screen-reader path.
- Full fallback routes exist for every section and project, with metadata.
- `Person` JSON-LD, a dynamic sitemap, `robots.txt`, and an Open Graph image are
  generated at build time.
- Respects `prefers-reduced-motion`; CRT scanlines, motion, and audio are all
  user-toggleable and persisted.

## Deployment

Deploy the Next.js app to Vercel and point `NEXT_PUBLIC_SITE_URL` at your domain.
Provision a Supabase project, run the SQL in `supabase/migrations/`, and set the
Supabase + narrator environment variables in your hosting provider. The custom domain
(`usamaishfaq.com`) can be moved over once the deployment is stable.

## License

Personal portfolio project. All portfolio content © Usama Ishfaq.
