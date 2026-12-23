"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/services/auth-client";

type UserRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

const destinations: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  OPERATOR: "/operator/dashboard",
  CUSTOMER: "/dashboard",
};

export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Checking your account...");

  useEffect(() => {
    let active = true;

    const finishSignIn = async () => {
      try {
        const result = await authClient.getSession();
        const user = result.data?.user as { role?: UserRole } | undefined;

        if (!user) {
          if (active) {
            setMessage("Google sign-in completed, but your session could not be found. Please try signing in again.");
          }
          return;
        }

        const role = user.role ?? "CUSTOMER";
        window.location.replace(destinations[role] ?? "/dashboard");
      } catch {
        if (active) {
          setMessage("We couldn't verify your session. Please try signing in again.");
        }
      }
    };

    void finishSignIn();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="text-3xl">♻️</div>
        <h1 className="text-xl font-bold text-slate-900">Completing sign in</h1>
        <p className="text-sm text-slate-600" role="status">{message}</p>
        {message !== "Checking your account..." && (
          <Link href="/login" className="inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
            Return to login
          </Link>
        )}
      </div>
    </main>
  );
}
