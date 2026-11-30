# PHOENIX Gaming — Project Rules

PHOENIX Gaming is an independent international gaming social ecosystem ("Gaming is more than playing. It's belonging.").
It is NOT PHOENIX PLAY or any other PHOENIX product — never merge code, data or branding concepts with them.

## Read first
| Need | Document |
|---|---|
| Vision & modules A–P | `docs/PROJECT_VISION.md` |
| Phases, milestones, next tasks | `docs/PRODUCT_ROADMAP.md` |
| System architecture, module map | `docs/ARCHITECTURE.md` |
| Schema, tables, migrations | `docs/DATABASE.md` |
| Visual language, tokens, components | `docs/DESIGN_SYSTEM.md` |
| Endpoints | `docs/API_REFERENCE.md` |
| Security model | `docs/SECURITY.md` |
| Agent team & model routing | `docs/AGENT_ROLES.md` |
| Decision log (ADRs) | `docs/DECISIONS.md` |
| What happened, when | `docs/DEVELOPMENT_LOG.md` |
| Running / deploying | `docs/DEPLOYMENT.md` |
| Open problems | `docs/KNOWN_ISSUES.md` |

## Stack (see ADRs in docs/DECISIONS.md)
- Bun workspaces monorepo, TypeScript strict everywhere.
- `apps/api` — Bun + Hono, Drizzle ORM, PostgreSQL 16, Zod validation, Bun WebSockets.
- `apps/web` — Vite + React 19 + React Router + TanStack Query, hand-written CSS on design tokens.
- `packages/shared` — Zod schemas, types, constants and i18n catalogs shared by api and web.

## Commands
```
bun install                    # install all workspaces
bun run db:up                  # start local PostgreSQL (see docs/DEPLOYMENT.md)
bun run db:migrate             # apply migrations
bun run dev                    # api :4000 + web :5173
bun run test                   # all unit/integration tests
bun run typecheck              # tsc across workspaces
bun run e2e                    # Playwright (pass --trace off)
```

## Non-negotiable rules
1. **Real data only.** No fake buttons, no simulated success, no placeholder statistics shown as real. Empty states instead.
2. **Never fabricate** official game data, credentials, users, metrics or integrations.
3. **Server is the authority.** Every permission is enforced in the API; the frontend only hides what the API already forbids.
4. **Validate at the edge** with Zod schemas from `packages/shared`. Never build SQL by string concatenation.
5. **No secrets in source.** Config comes from env vars validated in `apps/api/src/config.ts`; document new ones in `.env.example` and `docs/DEPLOYMENT.md`.
6. **Every user-facing string goes through i18n** (`packages/shared/src/i18n`). English is the source locale.
7. **Design tokens only.** No raw hex colors or ad-hoc spacing in components; extend `apps/web/src/styles/tokens.css` and document it.
8. **Schema changes = migration.** Edit `apps/api/src/db/schema/*`, run `bun run db:generate`, commit the SQL, update `docs/DATABASE.md`.
9. **Definition of done** (docs/PRODUCT_ROADMAP.md §DoD): UI + API + persistence + permissions + validation + errors + loading/empty states + responsive + tests passing + docs updated.
10. **Never claim tests pass without running them.** Report failures verbatim.
11. **Ask the owner before:** destructive data ops, production deploys, spending money, paid infra, external services needing their credentials, DNS/production config, legal/business commitments.
12. Paid entry, cash prizes, marketplace payments: architecture only until a legal/payment/fraud review exists.
13. Log notable work in `docs/DEVELOPMENT_LOG.md` and every architectural choice in `docs/DECISIONS.md`.

## Agent team
Project subagents live in `.claude/agents/`. The orchestrator (main session) delegates by role and reviews every result.
Model routing: Haiku for lightweight/docs/research, Sonnet for implementation and reviews, Opus only for escalations listed in `docs/AGENT_ROLES.md`.
Agents touching the same files must be sequenced, never run in parallel.
