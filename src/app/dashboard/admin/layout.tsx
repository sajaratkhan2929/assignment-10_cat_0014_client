"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/services/auth-client";
import { useSession } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";

const links = [
  { href: "/admin/dashboard", label: "Overview" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/operators", label: "Operators" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/areas", label: "Service areas" },
  { href: "/admin/recycling-centers", label: "Recycling centers" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/chat", label: "AI assistant" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; name?: string } | undefined;
  const allowed = user?.role === "ADMIN";

  useEffect(() => {
    if (!isPending && !allowed) router.replace(user ? "/access-denied" : "/login");
  }, [isPending, allowed, user, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;
  return (
    <div className="min-h-screen bg-stone-100 md:flex">
      <aside className="min-w-0 space-y-4 bg-primary p-4 text-ivory sm:p-5 md:w-60 md:shrink-0 md:space-y-6">
        <Link href="/" className="block text-xl font-bold text-white hover:text-secondary">♻️ GreenLoop</Link>
        <Link href="/" className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-ivory transition hover:bg-white/10">← Home page</Link>
        <nav className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-2 md:mx-0 md:flex-col md:overflow-visible md:px-0 md:pb-0">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${path === l.href ? "bg-secondary font-semibold text-[#1F1C17]" : "hover:bg-white/10"}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-ivory/80">Signed in as {user?.name}</p>
        <button type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }} className="text-sm text-amber-300">Sign out</button>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8"><header className="mb-6 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-3 py-3 shadow-sm sm:px-5 sm:py-4"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">GreenLoop</p><p className="break-words text-sm font-semibold text-earth">Admin workspace</p></div><div className="shrink-0"><NotificationBell /></div></header>{children}</main>
    </div>
  );
}
