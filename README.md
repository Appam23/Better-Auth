# Better Auth + Astro + Express

The client is an Astro/Svelte app. The Express server uses MongoDB for application data and Better Auth email/password authentication.

## Local setup

1. Create a MongoDB database user with read/write access to the configured database, and allow your current IP in MongoDB Atlas Network Access.
2. Create `server/.env` with your MongoDB connection and Better Auth settings:

   ```dotenv
   DATABASE_URL=mongodb+srv://<user>:<encoded-password>@<cluster>/<database>
   DATABASE_NAME=better_auth
   PORT=3000
   CLIENT_URL=http://localhost:4322
   BETTER_AUTH_URL=http://localhost:3000
   BETTER_AUTH_SECRET=<a-random-secret-of-at-least-32-characters>
   ```

   Generate a unique secret for each environment. Keep `.env` files private and never commit them.
3. Create `client/.env`:

   ```dotenv
   PUBLIC_BACKEND_URL=http://localhost:3000/api
   ```

   This is a public API URL, not a secret.
4. In one terminal, install and start the server:

   ```bash
   cd server
   pnpm install
   pnpm dev
   ```

5. In another terminal, install and start the client on the configured origin:

   ```bash
   cd client
   pnpm install
   pnpm dev --port 4322
   ```

## Verify

- Client: http://localhost:4322
- Sign in or create an account: http://localhost:4322/login
- Backend health check: http://localhost:3000/health
- Visit Notes while signed in, create a note, then refresh to verify persistence.
- Notes are private to the authenticated user. Older notes without an owner remain in MongoDB but are not shown to users.

## Deploy to Render on one origin

Deploy one Render Web Service from the repository root so the frontend and API
share a host and Better Auth session cookies work in the browser.

- Root Directory: leave blank
- Build Command:

  ```bash
  cd client && pnpm install --frozen-lockfile && pnpm build && cd ../server && pnpm install --frozen-lockfile
  ```

- Start Command:

  ```bash
  cd server && pnpm start
  ```

Set these environment variables on the Render service:

- `DATABASE_URL`: MongoDB connection string
- `DATABASE_NAME`: `better_auth`
- `BETTER_AUTH_SECRET`: a unique random secret of at least 32 characters
- `BETTER_AUTH_URL`: the Render service's public URL
- `CLIENT_URL`: the same Render service URL

The client uses same-origin `/api` requests in production unless
`PUBLIC_BACKEND_URL` is explicitly set. Do not set it to the old separate
backend URL for this deployment. The service serves the frontend from
`client/dist` after the build.
