"use client";

import { useState } from "react";
import { authClient } from "@/services/auth-client";

export default function GoogleButton() {
  const [error, setError] = useState("");

  const signIn = async () => {
    setError("");
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/auth/callback`,
    });
    if (result.error) setError(result.error.message || "Google sign-in is not available");
  };

  return (
    <div className="space-y-2">
      <button type="button" onClick={signIn} className="w-full rounded-xl border border-slate-300 py-3 text-sm font-semibold">
        Continue with Google
      </button>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
