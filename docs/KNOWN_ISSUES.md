# Known Issues & Open Decisions

## Owner decisions needed (blocking later phases)
| # | Decision | Blocks | Notes |
|---|---|---|---|
| O-1 | Email provider (SMTP / transactional API) + sender domain | Email verification, password reset (Phase 2) | Needs owner credentials; integration will be built behind an interface |
| O-2 | Object storage + CDN for media (S3-compatible) | Avatars, banners, image posts (Phase 2) | Needs owner account/credentials |
| O-3 | Hosting target for staging/production | Any deployment | Proposal in DEPLOYMENT.md; no paid infra created |
| O-4 | Minimum age and jurisdictions requiring age gating | Registration copy, legal pages | Currently "at least 16" checkbox; needs legal review |
| O-5 | Game metadata provider (IGDB, RAWG, …) and its licence terms | Game Database (Phase 3) | Requires owner API credentials; no data is fabricated meanwhile |
| O-6 | Privacy Policy & Terms of Service text | Public launch | Legal deliverable; agents can prepare structure only |

## Technical issues
| # | Issue | Severity | Plan |
|---|---|---|---|
| T-1 | Rate limiter is in-memory → per instance only | Medium (before multi-instance) | Move to Redis/Postgres store before scaling out |
| T-2 | Registration with an existing email returns a generic 409 — still distinguishable from success, so email enumeration is only rate-limited, not prevented | Low/Medium | Once email (O-1) exists: always respond "check your inbox" and send "you already have an account" email |
| T-3 | Project subagents in `.claude/agents/` are only registered at session start; in the session that created them they were invoked as `general-purpose` agents instructed to adopt the definition file | Info | Future sessions use them by name |
| T-4 | SPA only: public pages are not server-rendered (SEO) | Low now | ADR-004 — revisit in Phase 3 |
| T-5 | No email verification yet, so unverified accounts are fully functional | Medium before launch | Gate posting/messaging on verification in Phase 2 |
