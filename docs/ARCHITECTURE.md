# Architecture

Status: **v1.1 — accepted for Phase 1–2** (ADR-001…ADR-016 in `DECISIONS.md`; v1.1 folds in the Principal Architect review).

## 1. Shape: modular monolith

```
                    ┌──────────────────────────── apps/web (Vite + React SPA) ───────────────────────────┐
 Browser ──HTTPS──► │ routes/ · features/<module>/ · components/ui · lib/api (TanStack Query) · i18n      │
                    └───────────────┬───────────────────────────────────────────────┬──────────────────┘
                                    │ REST /api/v1 (JSON, cookie session)            │ WebSocket /api/v1/ws
                    ┌───────────────▼───────────────────────────────────────────────▼──────────────────┐
                    │ apps/api (Bun + Hono)                                                             │
                    │  http/ middleware: request-id → logger → security headers → CORS/Origin →         │
                    │                    rate limit → session → error envelope                          │
                    │  modules/<name>/ routes.ts → service.ts → repo (Drizzle)                           │
                    │  realtime/ hub (per-user channels) ◄── domain events (in-process bus)             │
                    │  jobs/ (in-process scheduler now; queue later)                                     │
                    └───────────────┬───────────────────────────────────────────────┬──────────────────┘
                                    │                                               │
                              PostgreSQL 16                                  Object storage (S3-compatible,
                                                                              Phase 2+ for media)
 packages/shared: Zod schemas, DTO types, enums, constants, i18n catalogues — imported by api and web.
```

**Why a monolith:** one team, one deploy, transactional integrity across identity/social data, simplest operations. Modules have hard boundaries so that hot spots (realtime, feed fan-out, search, media) can be extracted later without rewrites. Extraction triggers are listed in §8.

## 2. Repository layout

```
apps/
  api/
    src/
      config.ts              env validation (Zod) — the only place that reads process.env
      index.ts               server bootstrap (Bun.serve with Hono + websocket)
      app.ts                 builds the Hono app (used by tests without a socket)
      db/
        client.ts            postgres.js + drizzle
        schema/<module>.ts   tables per module
        migrations/          generated SQL (committed, immutable)
        seed-reference.ts    reference data only (platforms, genres, categories)
      http/                  middleware, error envelope, auth guards
      lib/                   crypto, ids, pagination, logger, events bus
      modules/<module>/      routes.ts · service.ts · policy.ts · *.test.ts
      realtime/              websocket hub
    test/                    integration tests + helpers (real phoenix_test DB)
  web/
    src/
      app/                   router, providers, shell layout
      components/ui/         design-system primitives (Button, Avatar, Card, Tabs, …)
      components/shell/      navigation rail, top bar, mobile dock
      features/<module>/     screens + hooks per module
      lib/                   api client, query client, i18n hook, format helpers
      styles/                tokens.css, base.css, utilities.css
packages/
  shared/
    src/schemas/<module>.ts  Zod request/response schemas
    src/i18n/                locale catalogues (en is source)
    src/constants.ts
docs/                        project memory
e2e/                         Playwright specs
```

## 3. Module boundaries & dependency map

Each backend module owns its tables. Other modules call its **service** — never its tables. Dependencies point downward only:

```
Layer 0  identity (users, sessions, auth)  ·  platform (reference data)  ·  jobs  ·  media (uploads)
Layer 1  profiles (PHOENIX ID)  ·  account-settings  ·  games (catalogue)  ·  moderation-core (blocks, reports via
         resolver registry — never imports content modules)  ·  audit  ·  privacy (export/erasure, ADR-011)
Layer 2  social-graph (follows)  ·  progression (XP, reputation, achievements)
Layer 3  feed (posts, comments, reactions)  ·  communities  ·  discussions  ·  squads/teams  ·  messaging
Layer 4  events/tournaments  ·  notifications (consumes events from all)  ·  atelier (cosmetics)
Layer 5  search  ·  realtime gateway  ·  discover/home (aggregate each module's exported query surface)  ·  admin (orchestrates all)  ·  marketplace (planned)
```

| Module | Depends on | Emits domain events |
|---|---|---|
| identity | — | user.registered, user.deleted |
| profiles | identity, platform, games | profile.updated |
| social-graph | identity, moderation-core | follow.created |
| moderation-core | identity | report.created, user.blocked |
| games | platform | — |
| feed | profiles, social-graph, moderation-core, games | post.created, comment.created, reaction.added |
| communities | profiles, games, moderation-core | community.member.joined |
| discussions | profiles, games, communities?, moderation-core | thread.created, reply.created |
| squads | profiles, games, platform | squad.application.created, team.invite.created |
| messaging | identity, moderation-core (blocks) | message.sent |
| notifications | (subscribes to events above) | notification.created → realtime |
| progression | (subscribes to events) | xp.awarded, achievement.unlocked |
| events | squads (teams), profiles, communities | event.registration.created |
| atelier | profiles, progression | cosmetic.unlocked |
| home/discover | read-only over the above | — |
| admin | all services, audit | audit.* |

**Domain events** use a transactional outbox (ADR-013): the publisher inserts the event in its own transaction, and a dispatcher delivers it at least once to idempotent handlers. Event contracts live in `packages/shared`. Notifications store a snapshot (i18n key + data), never join back into content tables.

**Boundary rules (ADR-014/016):** cross-module imports only through `modules/<m>/index.ts`. Counters live in the owning module's tables, not in `profiles`. The single upward call is registration (identity → profiles.createProfile).

## 4. API design
- REST, JSON, versioned under `/api/v1`. Resource-oriented paths, plural nouns.
- Request/response bodies are Zod schemas from `packages/shared` — the contract between api and web.
- Error envelope: `{ "error": { "code": "VALIDATION_FAILED", "message": "…", "details": {…} } }` with stable `code`s.
- Pagination: cursor-based (`?cursor=…&limit=…` → `{ items, nextCursor }`), never offset for feeds.
- Auth: opaque session cookie `phx_session`. Mutations require same-origin `Origin` header (CSRF defence).
- Idempotency: write endpoints that may be retried by clients (posting, applications) accept `Idempotency-Key` (Phase 2+).
- Real-time: one authenticated WebSocket per tab at `/api/v1/ws`; server pushes typed events (`notification`, `message`, `presence`). Clients never send privileged commands over WS without the same service-layer checks.

## 5. Frontend architecture
- SPA (Vite + React 19). SEO-critical public pages (game pages, public profiles, communities) will get server rendering/prerender in Phase 3 — the router and data layer are chosen to allow that (ADR-004).
- Data: TanStack Query; one hook per endpoint in `features/<module>/api.ts`; query keys centralised.
- Routing: React Router; route-level code splitting per module.
- State: server state in Query; UI state local; no global store until needed.
- Styling: hand-written CSS with design tokens (CSS custom properties), component-scoped class names `phx-<component>`. No UI kit (originality, ADR-005).
- i18n: typed message catalogue, `t(key, params)`, `Intl` for dates/numbers. Locale negotiation: user setting → `Accept-Language` → `en`.
- Accessibility: semantic landmarks, skip link, focus rings, reduced motion, 44px targets.

## 6. Cross-cutting concerns
| Concern | Approach |
|---|---|
| Config | `apps/api/src/config.ts` Zod-validated env; app refuses to start on invalid config |
| Logging | Structured JSON lines (request id, user id, route, latency); no secrets/PII payloads |
| Errors | Central `AppError(code, status)`; unknown errors → 500 with request id, details logged |
| Rate limiting | Token bucket per IP + per user per route class; in-memory now, Redis/Postgres-backed when >1 instance |
| Security headers | CSP, HSTS (prod), X-Content-Type-Options, Referrer-Policy, frame-ancestors none |
| Media | Phase 2: direct-to-S3 presigned uploads, server-side validation + re-encode worker, CDN delivery from separate domain |
| Search | Phase 3: PostgreSQL full-text (`tsvector`) + trigram; move to dedicated search engine when needed |
| Time | All timestamps `timestamptz` UTC; formatting client-side per locale |
| IDs | UUID primary keys; public handles (username, community slug) separately unique |

## 7. Environments
development (local Postgres, Vite dev server proxying `/api`) → staging (production-like, seeded reference data only) → production. Details in `DEPLOYMENT.md`.

## 8. Extraction triggers (when to leave the monolith)
- **Realtime gateway** when concurrent sockets exceed what one instance handles or we need multi-instance fan-out → add Redis pub/sub first, separate gateway second.
- **Media processing** as soon as video lands (CPU-heavy, separate worker).
- **Search** when Postgres FTS latency or relevance becomes a product problem.
- **Feed fan-out** when follower counts make fan-out-on-read too slow → precomputed timelines.

## 9. Game metadata integration
`games` stores our own catalogue rows with `source` + `external_ids` (jsonb). Provider adapters (IGDB, RAWG, etc.) implement `GameMetadataProvider` and require owner-supplied credentials; nothing is fetched or invented without them. Manual entries by admins are marked `source = 'manual'` and must cite their source.
