# Security & Privacy

Owner: Security Engineer (agent 06). Status per control: ✅ implemented · 🟡 next phase · ⚪ planned.

## Threat model (summary)
Assets: account credentials, sessions, private messages, email addresses, blocked/report data, moderation tools, admin powers.
Actors: anonymous attackers (credential stuffing, enumeration, scraping), malicious members (harassment, spam, XSS, IDOR, XP farming), compromised moderators, insiders.

## Authentication
- ✅ Passwords hashed with **argon2id** (`Bun.password`, default memory/time cost); min 10 chars, max 128; checked against a small common-password list.
- ✅ Login errors are generic ("Email or password is incorrect"); registration conflict responses do not reveal whether an **email** exists (username uniqueness is public by nature).
- ✅ Constant work on unknown email (dummy hash verify) to blunt timing-based enumeration.
- 🟡 Email verification (required before posting/messaging) and password reset with single-use hashed tokens.
- ⚪ Optional TOTP 2FA; mandatory for staff roles before Admin Center launch.
- ⚪ OAuth login providers (Discord/Steam/Google/etc.) — requires owner credentials.

## Sessions
- ✅ 32-byte CSPRNG token, base64url, stored only as SHA-256 hash. Cookie `phx_session`: `HttpOnly`, `SameSite=Lax`, `Secure` in non-dev, `Path=/`, 30-day sliding expiry.
- ✅ New session on every login (no fixation); logout deletes the session row.
- 🟡 "Log out everywhere", revoke on password change, device list in settings.

## CSRF
- ✅ All state-changing requests require an `Origin` (or `Referer`) header matching `APP_ORIGIN`; SameSite=Lax cookie as second layer. JSON-only bodies.

## Authorization
- ✅ Platform roles: `member < moderator < admin < owner`. Account status (`suspended`, `banned`) checked at session resolution.
- Policies live in each module's `policy.ts`; services call them before every read of non-public data and every write. Frontend checks are cosmetic only.
- Resource-scoped roles (community owner/moderator, team captain) are evaluated in the owning module's policy.
- IDOR: every `:id` route loads the resource and checks ownership/membership in the service. Tests cover cross-user access for every private resource.

## Input & output
- ✅ Zod validation at the edge with strict length limits; unknown keys stripped.
- ✅ Parameterised queries only (Drizzle / tagged templates).
- ✅ User content is plain text rendered by React (auto-escaped). No `dangerouslySetInnerHTML` on user content. If markdown is introduced: restricted subset + sanitiser + tests.
- ✅ Security headers: CSP (`default-src 'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, HSTS in production.

## Rate limiting & abuse
- ✅ Token-bucket limiter (in-memory, per IP and per user): auth (10/min/IP for login, 5/hour/IP for register), default API write limits.
- 🟡 Per-user posting/messaging/follow limits, new-account throttles, duplicate-content detection.
- ⚪ Shared store (Redis/Postgres) once >1 API instance.
- Progression anti-farming: idempotent XP events, daily caps, no XP for self-interaction or blocked users' interactions.

## Uploads (Phase 2)
Direct-to-storage presigned PUT with content-length and content-type constraints → server verifies magic bytes → images re-encoded (strip EXIF/GPS) → served from a separate CDN domain, never the app origin. Max sizes: avatar 2 MB, banner 5 MB, post image 10 MB. Video: architecture only.

## Privacy / GDPR
- Data minimisation: email, username, password hash, optional profile fields. No date of birth, phone or real name required. Age gate: users must confirm they are at least 16 (or local digital-consent age) — 🟡 with legal review.
- ⚪ Data export (JSON archive of the user's data) and account deletion (hard delete of personal data, content anonymised to "deleted player") — both required before public launch.
- ⚪ Cookie banner only needed if non-essential cookies are introduced; currently only the essential session cookie.
- Privacy policy and Terms are **owner/legal deliverables** — templates will be prepared, not legally authored by agents.
- Private messages: never exposed in admin bulk tooling; moderator access only through reports with audit logging.

## Logging & secrets
- Logs: request id, user id, route, status, latency. Never passwords, tokens, cookies, message bodies or emails.
- Secrets only via environment variables; `.env` files git-ignored; `.env.example` holds names only.

## Dependency hygiene
Pin versions via lockfile, review new dependencies (maintenance, downloads, install scripts), `bun audit`/`npm audit` in CI ⚪.
