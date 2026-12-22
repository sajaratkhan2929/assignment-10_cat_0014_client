"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/services/auth-client";
import { useSession } from "@/lib/auth-client";

const links = [
  { href: "/dashboard/operator", label: "Overview" },
  { href: "/dashboard/operator/requests", label: "My Collections" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; name?: string } | undefined;
  const allowed = user?.role === "OPERATOR";

  useEffect(() => {
    if (!isPending && !allowed) router.replace("/dashboard");
  }, [isPending, allowed, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;
  return (
    <div className="min-h-screen bg-stone-100 md:flex">
      <aside className="space-y-6 bg-slate-900 p-5 text-slate-200 md:w-60 md:shrink-0">
        <p className="text-xl font-bold text-white">♻️ GreenLoop</p>
        <nav className="flex flex-wrap gap-2 md:flex-col">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`rounded-lg px-3 py-2 text-sm ${path === l.href ? "bg-amber-400 font-semibold text-slate-900" : "hover:bg-slate-800"}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-slate-400">Signed in as {user?.name}</p>
        <button type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }} className="text-sm text-amber-300">Sign out</button>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
