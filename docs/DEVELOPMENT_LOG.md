# Development Log

Newest first. Every agent run is recorded with the model actually used.

## 2026-11-30 — Phase 0 + Phase 1 (session 1)

### Phase 0 — Project intelligence
- Inspected the repository (empty apart from a README) and the environment: Bun 1.4.4, Node 22, PostgreSQL 16 local, Chromium/Playwright preinstalled, npm registry reachable, no external credentials.
- Created `CLAUDE.md`, 10 agent definitions (`.claude/agents/`) and all `docs/` files.
- Architecture: modular monolith, Bun + Hono + Drizzle + PostgreSQL, Vite + React SPA, shared Zod contracts (ADR-001…010).

### Phase 1 — Foundation
- `packages/shared`: constants, progression curve, Zod schemas, typed i18n catalogue (en).
- `apps/api`:
  - Config validation, error envelope, security headers, Origin-based CSRF check, rate limiting, sessions.
  - Register, login, logout and me endpoints; profile read/update with visibility policy.
  - Migrations 0000–0002.
- `apps/web`:
  - "Ember & Obsidian" design tokens and a component library.
  - Shell: Spine, Command bar and mobile Dock.
  - Pages: Home (guest + signed-in), PHOENIX ID profile, Join, Sign-in, Settings, 404.
- Reviews applied:
  - Architecture: ADR-011…016.
  - Security: both highs and six of seven mediums fixed (body limit, log redaction, NUL/control-char hygiene, JSON-only bodies, consent storage, proxy IP handling, sliding cookie + absolute expiry + purge, stub minimisation, reserved names, argon2 concurrency cap, strict schemas).
- Orchestrator QA fix: mobile profile overflow (grid min-content).

### Verification (actually run)
- `bun run --cwd apps/api test`: 34 pass, 0 fail (real `phoenix_test` DB).
- `cd packages/shared && bun test`: 13 pass, 0 fail.
- `bun run typecheck` (shared, api, web): pass.
- `bun run build`: pass.
- `bunx playwright test --trace off`: 6 pass (desktop 1440 + Pixel 7) — join → settings → profile → wrong password → sign in.

### Agent runs
| Agent | Model | Task | Result |
|---|---|---|---|
| orchestrator | Opus | Phase 0 docs, architecture, shared package, API, integration, review fixes | done |
| 03 frontend-engineer* | Sonnet | Build apps/web Phase 1 | done; mobile overflow found + fixed in integration |
| 09 gaming-product-researcher* | Haiku | docs/research/COMPETITIVE_LANDSCAPE.md | done |
| 06 security-engineer* | Sonnet | Phase 1 security review (read-only) | 0 critical / 2 high / 7 medium / lows |
| 01 principal-architect* | Sonnet | Architecture + DB review (read-only) | ADR-011…016 accepted |

\* Run as `general-purpose` agents that adopted their `.claude/agents` definition, because definitions created mid-session only register at the next session start (KNOWN_ISSUES T-3).

### Housekeeping
- Deleted the two throwaway accounts the security agent created in the **dev** database while probing.
