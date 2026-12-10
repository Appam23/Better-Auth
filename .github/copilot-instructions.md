# Copilot instructions

- Read [project-overview.md](../project-overview.md) before making changes that span the client and server.
- Keep changes focused on the request. Follow the formatting, naming, and error-handling patterns of the files you modify.
- When adding Astro pages, use the shared layout. When changing data access, use the server's existing database helpers.
- Keep client requests and server route changes consistent; do not silently change API behavior.
- Use Better Auth for authentication. Protect private API routes with the server-verified session; never trust a user ID supplied by the client.
- Scope private data queries and writes to the authenticated session user, and do not expose legacy records without an owner.
- Read configuration from environment variables. Never add secrets, credentials, or local `.env` files to the repository.
- After code changes, run the relevant existing check: `cd client && pnpm build` for client changes or `cd server && pnpm start` only when appropriate for server validation. Do not claim a check passed unless it was run.
- There are no test scripts currently defined in the package manifests. If adding behavior that needs testing, prefer a focused test using existing project tooling rather than introducing a new test stack without need.
