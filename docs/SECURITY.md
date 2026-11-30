# Security & Privacy

Owner: Security Engineer (agent 06). Last review: 2026-11-30 (Phase 1). It found no criticals and 2 highs, both fixed. All mediums are fixed except registration email enumeration (needs email provider). Status per control: ✅ implemented · 🟡 next phase · ⚪ planned.

## Threat model (summary)
Assets: account credentials, sessions, private messages, email addresses, blocked/report data, moderation tools, admin powers.
Actors: anonymous attackers (credential stuffing, enumeration, scraping), malicious members (harassment, spam, XSS, IDOR, XP farming), compromised moderators, insiders.

## Authentication
- ✅ Passwords hashed with **argon2id** (`Bun.password`); concurrency capped at 4 hashes (memory DoS guard); min 10 chars, max 128; small common-password deny-list + must not contain the username. 🟡 Breached-password (k-anonymity) check.
- ✅ Login errors are generic ("Email or password is incorrect").
- ⚠️ Registration **does** reveal whether an email exists (generic 409 vs 201), mitigated only by rate limits. It will be fixed by the verify-first flow (always "check your inbox"), which needs an email provider (KNOWN_ISSUES O-1/T-2).
- ✅ Reserved usernames (staff/platform/route names) blocked.
- ✅ Constant work on unknown email (dummy hash verify, pre-warmed at boot) to blunt timing-based enumeration.
- ✅ Per-account login throttle (20 / 15 min) on top of per-IP limits (credential stuffing).
- 🟡 Email verification (required before posting/messaging) and password reset with single-use hashed tokens.
- ⚪ Optional TOTP 2FA; mandatory for staff roles before Admin Center launch.
- ⚪ OAuth login providers (Discord/Steam/Google/etc.) — requires owner credentials.

## Sessions
- ✅ 32-byte CSPRNG token, base64url, stored only as SHA-256 hash. Cookie `phx_session` (dev) / `__Host-phx_session` (production): `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`.
- ✅ 30-day sliding expiry (server row and cookie re-issued together) capped by a 90-day absolute lifetime. Expired sessions (which hold IP and user agent) are purged hourly.
- ✅ New session on every login (no fixation); logout deletes the session row.
- 🟡 "Log out everywhere", revoke on password change, device list in settings.

## CSRF
- ✅ All state-changing requests require an `Origin` (or `Referer`) header matching `APP_ORIGIN` (normalised); SameSite=Lax cookie as second layer; bodies must be `application/json` (415 otherwise). 🟡 The WebSocket upgrade (Phase 4) needs its own Origin check.

## Authorization
- ✅ Platform roles: `member < moderator < admin < owner`. Account status (`suspended`, `banned`) checked at session resolution.
- Policies live in each module's `policy.ts`; services call them before every read of non-public data and every write. Frontend checks are cosmetic only.
- Resource-scoped roles (community owner/moderator, team captain) are evaluated in the owning module's policy.
- IDOR: every `:id` route loads the resource and checks ownership/membership in the service. Tests cover cross-user access for every private resource.

## Input & output
- ✅ Zod validation at the edge; **strict** schemas (unknown keys rejected); text normalised (NFC, well-formed, control chars stripped; names also lose bidi/zero-width format chars and must stay visible). Body limit 32 KB.
- ✅ Parameterised queries only (Drizzle / tagged templates).
- ✅ User content is plain text rendered by React (auto-escaped). No `dangerouslySetInnerHTML` on user content. If markdown is introduced: restricted subset + sanitiser + tests.
- ✅ API security headers: CSP `default-src 'none'; frame-ancestors 'none'` (JSON API), `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, HSTS in production.

## Rate limiting & abuse
- ✅ Fixed-window limiter (in-memory, per IP and per user; IPv6 keyed per /64; memory-bounded): login 10/min/IP + 20/15min/account, register 5/hour/IP, global 600/min.
- ✅ Client IP from the socket, or from the right of `X-Forwarded-For` when `TRUST_PROXY_HOPS` > 0 (never the spoofable leftmost entry).
- 🟡 Per-user posting/messaging/follow limits, new-account throttles, duplicate-content detection.
- ⚪ Shared store (Redis/Postgres) once >1 API instance.
- Progression anti-farming: idempotent XP events, daily caps, no XP for self-interaction or blocked users' interactions.

## Uploads (Phase 2)
Direct-to-storage presigned PUT with content-length and content-type constraints → server verifies magic bytes → images re-encoded (strip EXIF/GPS) → served from a separate CDN domain, never the app origin. Max sizes: avatar 2 MB, banner 5 MB, post image 10 MB. Video: architecture only.

## Privacy / GDPR
- ✅ Consent evidence stored: `terms_accepted_at` + `terms_version` (GDPR Art. 7(1)); the current terms version is a draft placeholder until O-6.
- Erasure model: anonymise in place (ADR-011).
- Data minimisation: email, username, password hash, optional profile fields. No date of birth, phone or real name required. Age gate: users must confirm they are at least 16 (or local digital-consent age) — 🟡 with legal review.
- ⚪ Data export (JSON archive of the user's data) and account deletion (hard delete of personal data, content anonymised to "deleted player") — both required before public launch.
- ⚪ Cookie banner only needed if non-essential cookies are introduced; currently only the essential session cookie.
- Privacy policy and Terms are **owner/legal deliverables** — templates will be prepared, not legally authored by agents.
- Private messages: never exposed in admin bulk tooling; moderator access only through reports with audit logging.

## Logging & secrets
- Logs: request id, user id, route, status, latency. Never passwords, tokens, cookies, message bodies or emails. ✅ Unhandled errors log only name, pg code, constraint and stack frames (ORM error messages embed SQL parameters), covered by a test.
- Secrets only via environment variables; `.env` files git-ignored; `.env.example` holds names only.

## Dependency hygiene
Pin versions via lockfile, review new dependencies (maintenance, downloads, install scripts), `bun audit`/`npm audit` in CI ⚪.
