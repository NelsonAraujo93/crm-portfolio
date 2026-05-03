# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Layout

This is a MERN stack CRM/service management app split across two sibling directories:

- `tradeRoofing/traderoofing-app/` — React 18 frontend (this repo)
- `TradeRoofingDeploy/TradeRoofingDeploy/` — Node.js/Express/MongoDB backend (sibling repo)

The backend serves the frontend's production build from its `Api/` directory. In dev, both run independently.

## Commands

### Frontend (`traderoofing-app/`)
```bash
npm start          # dev server on :3000
npm run build      # production build → output goes to backend's Api/ directory
npm test           # run all tests (watch mode)
npm test -- --watchAll=false --testPathPattern=<file>  # run a single test file
```

### Backend (`TradeRoofingDeploy/`)
```bash
npm start          # starts nodemon → index.js on port 3902
# no test runner configured yet — backend has zero tests
```

### Environment Setup (Backend)
Create `.env` in `TradeRoofingDeploy/TradeRoofingDeploy/`:
```
JWT_SECRET=
JWT_EXPIRES_IN=
JWT_COOKIE_EXPIRES=
ACCES_TOKEN_MERCADOPAGO=
MONGO_URI=mongodb://localhost:27017/trade-roofing
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
```

## Architecture

### Auth Flow
JWT-based. The token is stored in `localStorage` as `userSesion`. On every app load, `Router.js` calls `GET /tRoofingApp/auth-user` with header `x-acces-token` to validate the session, then fetches the full user object. There is no refresh token — expiry is set via `JWT_EXPIRES_IN`.

### User Roles
Two user types share a common login but have separate Mongoose models:
- **Regular users** (`models/user.js`) — customers who book services
- **Manager users** (`models/managerUser.js`) — internal staff; flagged by `user.manager` or `user.superManager` booleans

The `Manager` component (route `/manager`) is the entire manager-side UI — a single top-level component that handles all manager workflows.

### API Structure
All backend routes are registered under `/tRoofingApp` via a single `routes/route.js` file. Three controllers handle all logic:
- `usersController` — auth, user CRUD, projects, reviews
- `adminController` — manager-facing views (users, services, dashboard, sliders)
- `servicesController` — service lifecycle (create → scheduled → working → finished/cancelled), requests, file uploads, quote creation

File uploads use `multer`: images go to `uploads/images/`, PDFs (invoices, proposals, requests) go to `uploads/invoices/`. Download routes stream files directly.

### Real-time (Socket.io)
All socket logic lives in `index.js`. The server broadcasts global events (`update-services`, `update-users`, `update-notify`) and user-scoped events (`update-messages-{userId}`, `update-services-{userId}`). The frontend connects via `Global.ws`.

### Frontend Global Config
`src/components/Global.js` is the single source for the API base URL (`Global.url`), WebSocket URL (`Global.ws`), and all dropdown option arrays (roof types, service types, request types). Switch between local dev and production by toggling the commented-out localhost URLs.

### Service Lifecycle States
Services progress through states managed in `servicesController`: created → scheduled (`update-service-state-scheduled`) → working (`update-service-state-working`) → finished (`finish-service`) or cancelled (`update-service-cancel`). Each transition is a dedicated PUT endpoint.

## Modernization Goals (active work)

This project is being converted into a generic CRM portfolio project:
- Remove all client branding, real credentials, and business-specific data
- Add **80% test coverage** (frontend: React Testing Library; backend: Jest + Supertest)
- Set up **CI/CD via Jenkins** and **code quality via SonarQube**
- All secrets must move to environment variables — nothing hardcoded

### Files requiring immediate cleanup before any public push
- `controllers/mailer.js` — SMTP credentials hardcoded
- `index.js` — MongoDB URI hardcoded
- `src/components/Global.js` — production URLs hardcoded
- `.env` — real JWT secret and MercadoPago token (rotate these keys)
- `src/assets/images/` and `public/` — client logo files
- All components referencing company name, phone, address, or domain
