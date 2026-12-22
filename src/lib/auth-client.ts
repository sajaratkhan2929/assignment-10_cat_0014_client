import { createAuthClient } from "better-auth/react";

const authBaseURL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  // Use an absolute URL during prerendering; Next.js forwards this client-domain
  // auth path to the backend, keeping OAuth state cookies on the client domain.
  baseURL: `${authBaseURL.replace(/\/$/, "")}/api/auth`,
});

export const { signIn, signUp, useSession } = authClient;
