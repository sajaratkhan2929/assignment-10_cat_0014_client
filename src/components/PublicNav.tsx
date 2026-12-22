"use client";

import Link from "next/link";
import { authClient } from "@/services/auth-client";

const links = [["/", "Home"], ["/about", "About us"], ["/services", "Services"], ["/waste-categories", "Categories"]];

export default function PublicNav() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;
  const dashboard = user?.role === "ADMIN" ? "/admin/dashboard" : user?.role === "OPERATOR" ? "/operator/dashboard" : "/dashboard";

  return (
    <header className="sticky top-0 z-20 border-b bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-4 text-sm">
        <Link href="/" className="mr-auto font-heading text-xl font-bold text-primary">♻️ GreenLoop</Link>
        {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        {user ? (
          <>
            <Link href={dashboard} className="font-semibold">Dashboard</Link>
            <details className="relative">
              <summary className="cursor-pointer rounded-full bg-primary px-4 py-2 text-white">{user.name}</summary>
              <div className="absolute right-0 mt-2 w-56 space-y-2 rounded-xl border bg-white p-3 shadow-sm">
                <p className="break-all text-xs text-slate-500">{user.email}</p>
                <Link href="/dashboard/profile" className="block">Profile</Link>
                <button type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Logout</button>
              </div>
            </details>
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register" className="rounded-full bg-primary px-4 py-2 text-white">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
