# Architecture Decision Records

Format: context → decision → consequences → alternatives. Accepted ADRs are immutable; supersede with a new ADR.

## ADR-001 — Modular monolith (2026-11-30, accepted)
**Context:** Single product team, broad feature set with strong data coupling (identity, social graph, moderation).
**Decision:** One API deployable with strict module boundaries (own tables, service-layer access only, downward dependencies).
**Consequences:** Simple ops and transactions; must police boundaries in review. Extraction triggers in ARCHITECTURE §8.
**Alternatives:** Microservices (premature: distributed transactions, ops cost); serverless functions (poor fit for WebSockets).

## ADR-002 — Bun runtime + Hono HTTP framework (accepted)
**Context:** Directive prefers Bun; need HTTP + WebSockets, TypeScript, testability.
**Decision:** Bun 1.x runtime, Hono for routing/middleware, Bun's native WebSocket server via `hono/bun`. Built-in `bun test` for tests, `Bun.password` (argon2id) for hashing.
**Consequences:** Fast startup, fewer deps. Hono is runtime-portable, so moving to Node is a small change if a host lacks Bun.
**Alternatives:** Node + Fastify (mature, but extra tooling); NestJS (heavy); Elysia (Bun-only lock-in, smaller ecosystem).

## ADR-003 — PostgreSQL 16 + Drizzle ORM + postgres.js (accepted)
**Decision:** Drizzle for typed SQL-first schema and drizzle-kit migrations; postgres.js driver.
**Consequences:** Schema lives in TypeScript, SQL migrations are reviewable; raw SQL remains easy for complex queries.
**Alternatives:** Prisma (heavier runtime engine, weaker raw SQL ergonomics); Kysely (no schema/migration generation).

## ADR-004 — Vite + React SPA now, SSR for public pages later (accepted)
**Context:** Most surfaces are authenticated and highly interactive; public pages (games, profiles, communities) need SEO in Phase 3.
**Decision:** Vite + React 19 + React Router + TanStack Query. Revisit in Phase 3: React Router framework mode (SSR) or prerendering for public routes.
**Alternatives:** Next.js (couples frontend hosting to its runtime and server model; heavier for a separate Bun API).

## ADR-005 — Hand-written CSS on design tokens, no UI kit (accepted)
**Context:** Originality is a core requirement; UI kits push toward generic looks.
**Decision:** CSS custom-property tokens + small owned component library. Icons: `lucide-react` (neutral line icons, tree-shaken).
**Consequences:** More upfront CSS, full visual control, no Tailwind/shadcn sameness.

## ADR-006 — Opaque server sessions in PostgreSQL (accepted)
**Decision:** 256-bit random token in `phx_session` HttpOnly cookie; only SHA-256 hash stored; 30-day sliding expiry; revocable per device.
**Consequences:** Instant revocation (bans, logout-all), no JWT key management. One DB lookup per request (indexed; cache later).
**Alternatives:** JWT (hard revocation), third-party auth provider (credentials/cost — can be added as an OAuth login method later).

## ADR-007 — Shared Zod contracts in `packages/shared` (accepted)
**Decision:** Request/response schemas, enums and constants defined once, imported by api (validation) and web (types + form validation).

## ADR-008 — Typed i18n catalogue, English source (accepted)
**Decision:** `packages/shared/src/i18n/<locale>.ts` objects; `en` defines keys; other locales typed as `Partial` with fallback to `en`. `Intl` APIs for formatting. Swap to ICU MessageFormat if plural/gender complexity demands.

## ADR-009 — In-process domain event bus (accepted)
**Decision:** Typed synchronous-after-commit event bus; notifications/progression subscribe. Becomes outbox + worker when we scale horizontally.

## ADR-010 — Model routing for the AI team (accepted)
See AGENT_ROLES.md. Sonnet default for engineering, Haiku for research/docs/routine infra, Opus only for escalation categories.
