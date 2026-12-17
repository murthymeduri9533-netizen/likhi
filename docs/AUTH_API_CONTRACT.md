# LIKHI Authentication REST API Contract

All authentication routes are implemented under `src/app/api/auth/*` using `httpOnly` refresh cookies (`likhi_auth`) and short-lived in-memory access tokens (`src/lib/authClient.ts`).

| Endpoint | Method | Request Payload | Success Response | Error Codes |
| --- | --- | --- | --- | --- |
| `/api/auth/otp/send` | `POST` | `{ "identifier": "user@example.com" }` | `200`: `{ "sent": true, "cooldownSeconds": 30 }` | `400`, `429` (cooldown) |
| `/api/auth/otp/verify` | `POST` | `{ "identifier": "user@example.com", "code": "123456" }` | `200`: `{ "user", "accessToken", "needsProfileName", "session" }` | `400`, `401` |
| `/api/auth/login` | `POST` | `{ "email": "...", "password": "..." }` | `200`: `{ "user", "session" }` | `400`, `401` |
| `/api/auth/signup` | `POST` | `{ "name": "...", "email": "...", "password": "..." }` | `201`: `{ "user", "session": null, "verificationCode" }` | `400` |
| `/api/auth/oauth/[provider]` | `POST` | `{ "email": "...", "name": "...", "linkExisting": false }` | `200`: `{ "user", "accessToken", "needsProfileName", "session" }` | `400`, `409` (conflict) |
| `/api/auth/refresh` | `POST` | `httpOnly` cookie | `200`: `{ "accessToken", "user" }` | `401` |
| `/api/auth/me` | `GET` | `httpOnly` cookie | `200`: `{ "user", "session" }` | — |
| `/api/auth/logout` | `POST` | — | `200`: `{ "ok": true }` | — |
