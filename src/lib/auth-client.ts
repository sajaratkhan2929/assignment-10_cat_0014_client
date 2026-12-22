import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Keep Better Auth requests and OAuth state cookies on the client domain.
  // next.config.mjs forwards /api/* to the backend server.
  baseURL: "/api/auth",
});

export const { signIn, signUp, useSession } = authClient;
