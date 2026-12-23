"use client";

import { useState } from "react";
import Link from "next/link";

import { authClient } from "@/services/auth-client";
import PasswordInput from "@/components/PasswordInput";
import GoogleButton from "@/components/GoogleButton";

export default function LoginPage() {
  const [role, setRole] = useState("CUSTOMER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message || "Failed to sign in");
      } else {
        const session = await authClient.getSession();
        const actual = (session.data?.user as { role?: string } | undefined)?.role || "CUSTOMER";
        if (actual !== role) {
          await authClient.signOut();
          setError(`This account is not ${role === "ADMIN" || role === "OPERATOR" ? "an" : "a"} ${role.toLowerCase()} account.`);
          return;
        }
        const home = { ADMIN: "/admin/dashboard", OPERATOR: "/operator/dashboard" }[actual] || "/dashboard";
        // A full page load makes every screen read the new session
        window.location.assign(home);
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-3 py-8 sm:px-4 sm:py-12">
      <div className="w-full min-w-0 max-w-md space-y-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-xl sm:space-y-8 sm:p-8">
        <div className="text-center space-y-2">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-2xl font-bold text-white shadow-md">
            ♻️
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome Back</h2>
          <p className="text-sm text-slate-500">Sign in to your EcoWaste Hub account</p>
        </div>

        {error && (
          <div className="break-words [overflow-wrap:anywhere] rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:p-4">
            {error}
          </div>
        )}

        <form className="min-w-0 space-y-4" onSubmit={handleLogin}>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Sign in as
            <select value={role} onChange={(e) => setRole(e.target.value)}
              className="mt-1 min-w-0 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm normal-case text-slate-900">
              <option value="CUSTOMER">Customer</option>
              <option value="OPERATOR">Operator</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Password
            </label>
            <PasswordInput
              
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <GoogleButton />

        <p className="text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link href="/register" className="font-semibold text-emerald-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}