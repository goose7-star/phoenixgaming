# Deployment & Operations

Status: local development fully working; staging/production **not provisioned** (requires owner decisions — see KNOWN_ISSUES.md).

## Local development
Prerequisites: Bun ≥ 1.4, PostgreSQL 16 (local service or `docker compose up -d db`).
```bash
bun install
bun run db:up            # creates role `phoenix` + databases phoenix_dev / phoenix_test (idempotent)
bun run db:migrate       # dev DB
NODE_ENV=test bun run --cwd apps/api db:migrate   # test DB
bun run db:seed          # reference data (platforms, genres)
bun run dev              # API :4000, web :5173 (Vite proxies /api → :4000)
bun run test && bun run typecheck && bun run build
```

## Environment variables (apps/api) — validated in `apps/api/src/config.ts`
| Var | Default (dev) | Production |
|---|---|---|
| `NODE_ENV` | development | `production` |
| `PORT` | 4000 | per host |
| `DATABASE_URL` | local phoenix_dev | **secret**, managed Postgres, TLS |
| `TEST_DATABASE_URL` | local phoenix_test | n/a |
| `APP_ORIGIN` | http://localhost:5173 | `https://<web domain>` (must be https) |
| `SESSION_TTL_DAYS` | 30 | 30 |
| `LOG_LEVEL` | info | info |
| `TRUST_PROXY` | false | `true` only behind a trusted proxy/load balancer that sets X-Forwarded-For |
Future: `SMTP_*` (email verification), `S3_*` (media), `SENTRY_DSN` (errors) — need owner-provided credentials.

## Target topology (proposal, pending owner approval)
- Web: static build (`apps/web/dist`) on a CDN.
- API: container (`bun src/index.ts`) on a managed container platform, ≥ 2 instances once the rate limiter and realtime use a shared store.
- DB: managed PostgreSQL 16 with PITR, private networking, TLS.
- Same-site deployment (`app.example.com` + `api` under `/api` on the same origin via the CDN/proxy) keeps cookies first-party and CSRF checks simple.
- Environments: development (local) → staging (production-like, no real user data) → production.

## Migrations
`bun run db:generate` after schema edits → review SQL → commit. Deploy runs `db:migrate` before the new API version receives traffic. Migrations must be backward compatible with the previous app version (expand → migrate → contract).

## Logging & monitoring
JSON logs to stdout (request id, route, status, latency, user id). Planned: error tracking (Sentry or equivalent), uptime check on `/api/v1/health`, DB metrics, alerting on 5xx rate and p95 latency.

## Backups & recovery
- Production: provider PITR (continuous WAL) + nightly logical `pg_dump` to separate storage, 30-day retention. Target **RPO ≤ 15 min, RTO ≤ 2 h**.
- Monthly restore drill into staging; record the result in DEVELOPMENT_LOG.md.
- Restore: provision new instance from PITR timestamp → run migrations check → point API `DATABASE_URL` → verify `/health` → announce.

## Release checklist (abridged — full list in Phase 9)
typecheck · tests · build · migrations reviewed · security review for auth/permission changes · docs updated · staging smoke test · owner approval for production.
