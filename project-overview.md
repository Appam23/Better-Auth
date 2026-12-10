# Project overview

This repository contains a small web application split into an Astro/Svelte client and an Express/MongoDB server. Each application has its own `package.json` and is run independently.

## Client

- `client/src/pages/` contains Astro routes. `index.astro` renders the welcome page; `login.astro` hosts sign-in/sign-up; `notes.astro` renders the notes UI.
- `client/src/layouts/Layout.astro` is the shared page shell and includes the navigation component.
- `client/src/components/` contains Svelte UI components. `Auth.svelte` handles sign-in/sign-up, `Notes.svelte` loads and creates notes, and `Header.svelte` provides navigation and sign-out.
- Astro is configured to use Svelte through `client/astro.config.mjs`.
- The notes component reads `PUBLIC_BACKEND_URL` and requests `/notes`. If unset, it sends requests to the same origin.

## Server and data flow

- `server/index.js` creates the Express app, initializes MongoDB, mounts Better Auth's `/api/auth/*` handler before JSON parsing, and exposes the HTTP endpoints.
- `server/auth.js` configures Better Auth email/password authentication with the MongoDB adapter.
- `GET /health` is a basic health check. `GET /api/notes` and `POST /api/notes` require a valid session; note reads and writes are scoped to that session's user ID.
- `server/database.js` owns the MongoDB client lifecycle shared by Better Auth and application data. Call `initializeDatabase()` before creating auth or serving requests; close it during shutdown.
- MongoDB configuration comes from `DATABASE_URL` and optional `DATABASE_NAME` (defaults to `better-auth`). Better Auth uses `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`. The server's allowed client origin comes from `CLIENT_URL` (defaults to `http://localhost:4322`).
- The notes component appends `/notes` to `PUBLIC_BACKEND_URL`, configured in the client's local `.env` as `http://localhost:3000/api`.

## Authentication and note ownership

The client uses Better Auth's Svelte client for sign-up, sign-in, session state, and sign-out. MongoDB notes are associated with the authenticated Better Auth user ID. Older notes without a `userId` remain in the database but are not returned to authenticated users.

## Development commands

- Client: `cd client && pnpm dev`; production build: `cd client && pnpm build`.
- Server: `cd server && pnpm dev`; start: `cd server && pnpm start`.
