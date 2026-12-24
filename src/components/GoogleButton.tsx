"use client";

import { useState } from "react";
import { authClient } from "@/services/auth-client";

export default function GoogleButton() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/auth/callback`,
      });
      if (result.error) {
        setError(result.error.message || "Google sign-in is not available");
      }
    } catch {
      setError("Unable to start Google sign-in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button type="button" onClick={signIn} disabled={loading} className="w-full rounded-xl border border-slate-300 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? "Connecting to Google..." : "Continue with Google"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
