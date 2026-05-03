# ElecStore Admin Dashboard

Production-grade React admin dashboard for the Electronics Store backend.

## Tech Stack
- React 18 + Vite
- Google Fonts: Syne (headings) + DM Mono (data/code)
- No UI framework — fully custom dark-mode design system
- Connects to Spring Boot backend via `/api/*`

## Screens

| Route | Page |
|---|---|
| `#dashboard` | Revenue charts, order pipeline, low-stock alerts |
| `#products` | Full CRUD, search, stock status, restock |
| `#orders` | Status filter, status update modal |
| `#transactions` | Paystack + Flutterwave history, failure logs |
| `#users` | Lock/unlock, enable, role badges |

## Quick Start

```bash
npm install
cp .env.example .env

# Development (proxies /api → http://localhost:8080)
npm run dev

# Production build
npm run build
```

## Backend Connection

The dashboard proxies all `/api/*` requests to `http://localhost:8080` in dev mode via `vite.config.js`.

For production, set `VITE_API_URL=https://your-api.com` in `.env`.

### Required backend routes (all from the Spring Boot backend):
- `POST /api/auth/login`
- `GET /api/admin/dashboard`
- `GET /api/products`, `POST`, `PUT /:id`, `DELETE /:id`
- `GET /api/categories`, `GET /api/brands`
- `GET /api/orders`, `PATCH /api/orders/:id/status`
- `GET /api/payments`
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/lock`, `PATCH /api/admin/users/:id/enable`
- `POST /api/admin/inventory/:productId/restock`

All routes require `Authorization: Bearer <jwt>` except login.
