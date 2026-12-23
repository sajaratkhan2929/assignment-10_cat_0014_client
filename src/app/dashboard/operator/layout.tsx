"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/services/auth-client";
import { useSession } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";

const links = [
  { href: "/operator/dashboard", label: "Dashboard" },
  { href: "/operator/requests", label: "Requests" },
  { href: "/operator/recycling", label: "Recycling" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/chat", label: "AI assistant" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; name?: string } | undefined;
  const allowed = user?.role === "OPERATOR";

  useEffect(() => {
    if (!isPending && !allowed) router.replace(user ? "/access-denied" : "/login");
  }, [isPending, allowed, user, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;
  return (
    <div className="min-h-screen bg-stone-100 md:flex">
      <aside className="space-y-6 bg-primary p-5 text-ivory md:w-60 md:shrink-0">
        <p className="text-xl font-bold text-white">♻️ GreenLoop</p>
        <nav className="flex flex-wrap gap-2 md:flex-col">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`rounded-lg px-3 py-2 text-sm ${path === l.href ? "bg-secondary font-semibold text-[#1F1C17]" : "hover:bg-white/10"}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-ivory/80">Signed in as {user?.name}</p>
        <button type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }} className="text-sm text-amber-300">Sign out</button>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8"><header className="mb-6 flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-5 py-4 shadow-sm"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">GreenLoop</p><p className="text-sm font-semibold text-earth">Operator workspace</p></div><NotificationBell /></header>{children}</main>
    </div>
  );
}
