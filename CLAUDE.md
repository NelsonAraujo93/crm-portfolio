# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Layout

Monorepo with two workspaces:

- `frontend/` — React 18 + Vite (SPA)
- `backend/` — Node.js + Express + MongoDB

In production the backend serves its own API only; the frontend is deployed separately. In dev both run independently.

## Commands

### Frontend (`frontend/`)
```bash
npm start               # Vite dev server on :3000
npm run build           # production build → frontend/dist/
npm test                # vitest in watch mode
npm run test:coverage   # vitest with coverage report
```

### Backend (`backend/`)
```bash
npm run dev    # nodemon on port 3902
npm start      # node index.js (production)
npm test       # jest --coverage
```

### Running both together (from repo root)
```bash
cd backend && npm run dev &
cd frontend && npm start
```

### Environment setup
Copy `.env.example` → `.env` in each workspace and fill in values:
- `frontend/.env.example`
- `backend/.env.example`

## Architecture

### Auth Flow
JWT-based. Token stored in `localStorage` as `userSesion`. On every app load, `frontend/src/Router.js` calls `GET /tRoofingApp/auth-user` with header `x-acces-token` to validate the session, then fetches the full user object. No refresh token — expiry via `JWT_EXPIRES_IN`.

### User Roles
Two user types share a common login but have separate Mongoose models:
- **Regular users** (`backend/models/user.js`) — customers who book services
- **Manager users** (`backend/models/managerUser.js`) — internal staff; flagged by `user.manager` or `user.superManager` booleans

The `Manager` component (route `/manager`) is the entire manager-side UI — a single top-level component that delegates to `MenuSwitcher`.

### API Structure
All routes registered under `/tRoofingApp` via `backend/routes/route.js`. Three controllers:
- `usersController` — auth, user CRUD, projects, reviews
- `adminController` — manager-facing views (users, services, dashboard, sliders)
- `servicesController` — service lifecycle, file uploads, quote creation

File uploads use `multer`: images → `uploads/images/`, PDFs → `uploads/invoices/`. Download routes stream files directly.

### Real-time (Socket.io)
All socket logic in `backend/index.js`. Broadcasts global events (`update-services`, `update-users`, `update-notify`) and user-scoped events (`update-messages-{userId}`). Frontend connects via `Global.ws` (`frontend/src/components/Global.js`).

### Frontend Config
`frontend/src/components/Global.js` is the single source for API base URL, WebSocket URL, and all dropdown option arrays. Values come from `VITE_API_URL` and `VITE_WS_URL` env vars.

### Service Lifecycle States
`created` → `scheduled` → `working` → `finished` or `cancelled`. Each transition is a dedicated PUT endpoint in `servicesController`.

## Modernization Status

- ✅ Phase 1 — All secrets in env vars, `.env` gitignored
- ✅ Phase 2 — Client branding removed, generic placeholders throughout
- ✅ Phase 3 — CRA → Vite, moment → date-fns, dead deps removed, jsonwebtoken v9
- 🔲 Phase 4 — 80% test coverage (vitest frontend, jest+supertest backend)
- 🔲 Phase 5 — Jenkins CI/CD + SonarQube quality gate
