# API overview

Interactive OpenAPI docs are available at `/docs`.

Auth: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/forgot-password`.
Dashboard: `GET /api/v1/dashboard`.
Administration: `GET/POST /api/v1/students`, `GET/POST /api/v1/courses`.
Teaching: `GET/POST /api/v1/attendance`, `GET/POST /api/v1/marks`.
AI: `POST /api/v1/ai/performance`, `POST /api/v1/ai/placement`, `POST /api/v1/chat`.

Send `Authorization: Bearer <access_token>` for protected endpoints.
