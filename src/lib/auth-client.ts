import { createAuthClient } from "better-auth/react";

const authBaseURL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  // Use an absolute URL for build-time rendering; Next.js rewrites /api/auth
  // to the backend so OAuth cookies remain on the client domain.
  baseURL: `${authBaseURL.replace(/\\/$/, "")}/api/auth`,
});

export const { signIn, signUp, useSession } = authClient;
