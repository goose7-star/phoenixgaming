# API Reference — `/api/v1`

Base URL (dev): `http://localhost:4000/api/v1` — the web dev server proxies `/api` to it, so the browser uses same-origin `/api/v1`.
Contracts: Zod schemas in `packages/shared/src/schemas/*` (names in brackets).

## Conventions
- JSON bodies only: any request with a body must send `Content-Type: application/json` (otherwise `415 UNSUPPORTED_MEDIA_TYPE`). Max body size 32 KB (`413 PAYLOAD_TOO_LARGE`).
- Input schemas are **strict**: unknown keys are rejected with `400 VALIDATION_FAILED`. Text fields are normalised (NFC, control/format characters removed, trimmed).
- Auth: `phx_session` HttpOnly cookie set by register/login. Send requests with `credentials: 'include'`.
- **CSRF:** every `POST/PUT/PATCH/DELETE` must carry an `Origin` header equal to `APP_ORIGIN` (browsers do this automatically). Otherwise `403 BAD_ORIGIN`.
- Errors: `{ "error": { "code", "message", "details?", "requestId?" } }` [`apiErrorSchema`]. `VALIDATION_FAILED` details = `{ fieldErrors: { field: [messageKey] } }` where message keys are i18n keys under `validation.*`.
- Every response carries `X-Request-Id`.
- Rate limited responses: `429 RATE_LIMITED` with `Retry-After` seconds.

| Code | HTTP |
|---|---|
| VALIDATION_FAILED | 400 |
| UNAUTHENTICATED | 401 |
| FORBIDDEN, BAD_ORIGIN, ACCOUNT_RESTRICTED | 403 |
| NOT_FOUND | 404 |
| CONFLICT | 409 |
| PAYLOAD_TOO_LARGE | 413 |
| UNSUPPORTED_MEDIA_TYPE | 415 |
| RATE_LIMITED | 429 |
| INTERNAL | 500 |

## System
### `GET /health` ✅
`200 { "status": "ok", "db": "ok" | "down", "version": string }` (503 if DB down).

## Auth (identity module)
### `POST /auth/register` ✅
Body [`registerInputSchema`]: `{ email, username, password, acceptTerms: true }`.
`201 { me: Me, profile: Profile }` + session cookie.
Errors: `400 VALIDATION_FAILED` (incl. `password.common`, `username.reserved`), `409 CONFLICT` with `details.fieldErrors.username = ['username.taken']` for a taken username. A taken **email** returns `409 CONFLICT` with the generic `registration.failed` key (no field attribution). Rate limit: 5 / hour / IP (IPv6 keyed per /64). Stores consent evidence (`terms_accepted_at`, `terms_version`).
⚠️ Known: a taken email is distinguishable from success (KNOWN_ISSUES T-2) until the verify-first flow ships.

### `POST /auth/login` ✅
Body [`loginInputSchema`]: `{ email, password }`. `200 { me, profile }` + new session cookie. `401 UNAUTHENTICATED` (generic message) on bad credentials; `403 ACCOUNT_RESTRICTED` if suspended/banned. Rate limits: 10 / min / IP and 20 / 15 min per account (email).

### `POST /auth/logout` ✅
`204`. Deletes the current session and clears the cookie. Idempotent.

### `GET /auth/me` ✅
`200 { me: Me, profile: Profile }` [`meSchema`, `profileSchema`] or `401 UNAUTHENTICATED`.

## Profiles (PHOENIX ID)
### `GET /profiles/:username` ✅
Case-insensitive username (must match the username format, else 404). Returns `200 { profile: Profile }` when the viewer may see it. When visibility forbids, it returns `200 { profile: ProfileStub }` with `restricted: true`:
- **private** (anyone but the owner): `{ username, restricted }` only.
- **members-only** (anonymous viewer): adds `displayName` and `avatarUrl`.

Otherwise `404 NOT_FOUND`. Suspended and banned accounts are 404 except to moderators and above. Email is never included.

### `PATCH /me/profile` ✅ (auth)
Body [`updateProfileInputSchema`] — any non-empty subset of `displayName, bio, region, languages, platforms, playStyle, visibility` (strict: other keys → 400). `200 { profile }`. Duplicates in arrays are removed server-side. Rate limit 30 / min / user.

## Planned (Phase 2+)
`POST /auth/verify-email`, `POST /auth/password/forgot`, `POST /auth/password/reset`, `GET/DELETE /me/sessions`, `POST/DELETE /profiles/:username/follow`, `GET /feed`, `POST /posts`, `GET/PATCH/DELETE /posts/:id`, `POST /posts/:id/comments`, `PUT/DELETE /posts/:id/reactions`, `POST /reports`, `POST/DELETE /blocks/:username`, `GET /ws` (WebSocket).
