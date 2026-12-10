import { createAuthClient } from "better-auth/svelte";

const backendUrl = import.meta.env.SSR
  ? import.meta.env.PUBLIC_BACKEND_URL || "http://localhost:3000/api"
  : import.meta.env.PUBLIC_BACKEND_URL ||
    (import.meta.env.DEV
      ? "http://localhost:3000/api"
      : `${window.location.origin}/api`);

export const authClient = createAuthClient({
  baseURL: `${backendUrl}/auth`,
  fetchOptions: {
    credentials: "include"
  }
});
