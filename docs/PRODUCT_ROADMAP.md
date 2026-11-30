# Product Roadmap

Development is incremental; the whole vision (`PROJECT_VISION.md`) is known up front. A phase ends only when its features meet the Definition of Done.

## Definition of Done (per feature)
Frontend exists · backend works · data persisted · permissions enforced server-side · validation · error handling · loading/empty/error states · responsive (390px & 1440px) · tests pass (actually run) · docs updated (API_REFERENCE, DATABASE, DEVELOPMENT_LOG).

## Phase 0 — Project intelligence ✅
Repo + environment inspection, agent team, CLAUDE.md, docs, architecture, database design, dependency map, roadmap.

## Phase 1 — Brand & design foundation ✅ (2026-11-30)
| # | Task | Owner | Status |
|---|---|---|---|
| 1.1 | Monorepo scaffold (bun workspaces, TS strict, shared package) | orchestrator | ✅ |
| 1.2 | API skeleton: config, health, error envelope, security headers, logging | backend | ✅ |
| 1.3 | DB foundation: users, sessions, profiles, reference tables + migration | database | ✅ |
| 1.4 | Design tokens, fonts, base CSS | creative/frontend | ✅ |
| 1.5 | UI component library (Button, Card, Avatar, Tabs, Field, EmptyState, Skeleton, …) | frontend | ✅ |
| 1.6 | App shell: Spine, Command bar, mobile Dock, routing, i18n | frontend | ✅ |
| 1.7 | Home page (structure + honest empty states) | frontend | ✅ |
| 1.8 | Initial PHOENIX ID profile interface | frontend | ✅ |
| 1.9 | Design review (desktop + mobile screenshots) | creative | ✅ |
| 1.10 | Auth foundation pulled forward: register/login/logout/me + profile read/update | backend | ✅ |
| 1.11 | Architecture + security reviews; fixes applied (ADR-011..016) | architect, security | ✅ |
| 1.12 | E2E suite (desktop + mobile) | QA | ✅ |

## Phase 2 — Core platform
Email verification & password reset (needs SMTP provider → owner credentials) · account settings (profile fields, privacy, sessions/devices) · PHOENIX ID complete (favorite games, platforms, region, languages) · media uploads (needs object storage → owner) · follows · social feed: posts, comments, replies, reactions, sharing, edit/delete, reporting · feed ranking v1 (recency + follow graph + engagement decay) · blocks.

## Phase 3 — Gaming community
Game catalogue (admin-managed + provider adapter interface) · Discover · Players search & filters (pg_trgm) · Communities (roles, channels, rules, moderation) · Discussions (12 categories, tags, bookmarks, FTS) · Squad Finder (recruitment posts, applications, invites) · Teams · SSR/prerender for public pages.

## Phase 4 — Social communication
WebSocket hub · private messaging (direct + group) · unread state · notifications + preferences · blocking everywhere · reporting pipeline · moderator queue.

## Phase 5 — Competitive ecosystem
Events · registration (solo/team) · tournaments (single/double elim, round robin) · brackets UI · scheduling · results & standings · event achievements. No paid entry / cash prizes.

## Phase 6 — Identity & customisation
PHOENIX Atelier (frames, animated banners, badges, name effects, themes, particles) · collections · XP/levels/reputation with anti-farming.

## Phase 7 — Administration
Admin Center: dashboard (real stats), user management, roles, moderation, suspensions/bans, content & community management, audit log viewer, system health, configuration, security monitoring. Staff 2FA mandatory.

## Phase 8 — Commercial expansion (planning)
Premium membership, sponsorships, affiliate integrations, marketplace, licensed products, payment provider — each gated by legal/payment/fraud review.

## Phase 9 — Production readiness
Security audit · performance audit · full e2e suite · mobile testing · backup restore drill · deployment & recovery runbooks · monitoring/alerting · release checklist · GDPR export/deletion · legal pages.

## Immediate next tasks (Phase 2 kickoff)
0. Foundations from reviews: `lib/ids.ts` (UUIDv7), outbox table + dispatcher (ADR-013), module `index.ts` surfaces + import lint rule (ADR-014), privacy module skeleton (export registry + erasure per ADR-011).
1. Session/device list + "log out everywhere" in Settings.
2. Follows (schema + endpoints + profile buttons + counters).
3. Posts/comments/reactions schema + feed endpoints + Home feed.
4. Blocks + reports core tables (needed by feed before launch).
5. Owner decisions: SMTP provider, object storage provider, hosting target (see KNOWN_ISSUES.md).
