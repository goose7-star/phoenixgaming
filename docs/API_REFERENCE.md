# API Reference — `/api/v1`

Base URL (dev): `http://localhost:4000/api/v1` — the web dev server proxies `/api` to it, so the browser uses same-origin `/api/v1`.
Contracts: Zod schemas in `packages/shared/src/schemas/*` (names in brackets).

## Conventions
- JSON bodies; `Content-Type: application/json` required on bodies.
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
| RATE_LIMITED | 429 |
| INTERNAL | 500 |

## System
### `GET /health` ✅
`200 { "status": "ok", "db": "ok" | "down", "version": string }` (503 if DB down).

## Auth (identity module)
### `POST /auth/register` ✅
Body [`registerInputSchema`]: `{ email, username, password, acceptTerms: true }`.
`201 { me: Me, profile: Profile }` + session cookie.
Errors: `400 VALIDATION_FAILED` (incl. `password.common`), `409 CONFLICT` with `details.fieldErrors.username = ['username.taken']` for a taken username. A taken **email** returns `409 CONFLICT` with the generic `registration.failed` key (no field attribution). Rate limit: 5 / hour / IP.

### `POST /auth/login` ✅
Body [`loginInputSchema`]: `{ email, password }`. `200 { me, profile }` + new session cookie. `401 UNAUTHENTICATED` (generic message) on bad credentials; `403 ACCOUNT_RESTRICTED` if suspended/banned. Rate limit: 10 / min / IP.

### `POST /auth/logout` ✅
`204`. Deletes the current session and clears the cookie. Idempotent.

### `GET /auth/me` ✅
`200 { me: Me, profile: Profile }` [`meSchema`, `profileSchema`] or `401 UNAUTHENTICATED`.

## Profiles (PHOENIX ID)
### `GET /profiles/:username` ✅
Case-insensitive username. Returns `200 { profile: Profile }` when the viewer may see it, `200 { profile: ProfileStub }` (`restricted: true`) when visibility forbids (members-only for anonymous viewers; private for anyone but the owner), `404 NOT_FOUND` otherwise. Email is never included.

### `PATCH /me/profile` ✅ (auth)
Body [`updateProfileInputSchema`] — any subset of `displayName, bio, region, languages, platforms, playStyle, visibility`. `200 { profile }`. Duplicates in arrays are removed server-side.

## Planned (Phase 2+)
`POST /auth/verify-email`, `POST /auth/password/forgot`, `POST /auth/password/reset`, `GET/DELETE /me/sessions`, `POST/DELETE /profiles/:username/follow`, `GET /feed`, `POST /posts`, `GET/PATCH/DELETE /posts/:id`, `POST /posts/:id/comments`, `PUT/DELETE /posts/:id/reactions`, `POST /reports`, `POST/DELETE /blocks/:username`, `GET /ws` (WebSocket).
