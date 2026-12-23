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
    <div className="flex h-screen flex-col overflow-hidden bg-stone-100 md:flex-row">
      <aside className="z-40 flex min-h-0 shrink-0 flex-col gap-3 bg-primary p-3 text-ivory sm:p-4 md:sticky md:top-0 md:h-screen md:w-60 md:gap-6 md:p-5">
        <Link href="/" className="block shrink-0 text-xl font-bold text-white hover:text-secondary">♻️ GreenLoop</Link>
        <Link href="/" className="hidden shrink-0 items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-ivory transition hover:bg-white/10 md:flex">← Home page</Link>
        <nav className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-col md:overflow-x-visible md:overflow-y-auto md:px-0 md:pb-0">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${path === l.href ? "bg-secondary font-semibold text-[#1F1C17]" : "hover:bg-white/10"}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3 border-t border-white/20 pt-2 text-xs md:mt-auto md:block md:pt-4">
          <p className="min-w-0 flex-1 truncate text-ivory/80 md:mb-3">Signed in as {user?.name}</p>
          <button type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }} className="shrink-0 text-amber-300">Sign out</button>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="z-30 flex shrink-0 min-w-0 flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-3 py-3 shadow-sm backdrop-blur sm:px-5 sm:py-4 md:px-8">
          <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">GreenLoop</p><p className="break-words text-sm font-semibold text-earth">Admin workspace</p></div>
          <div className="shrink-0"><NotificationBell /></div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
