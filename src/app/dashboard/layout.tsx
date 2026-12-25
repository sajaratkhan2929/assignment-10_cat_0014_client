"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/services/auth-client";
import { useSession } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";
import SiteFooter from "@/components/SiteFooter";

const links = [
  ["/", "Home page"],
  ["/dashboard", "Overview"],
  ["/dashboard/request-pickup", "Request pickup"],
  ["/dashboard/requests", "My requests"],
  ["/dashboard/payments", "Payments"],
  ["/dashboard/notifications", "Notifications"],
  ["/dashboard/chat", "AI assistant"],
  ["/dashboard/profile", "My profile"],
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; name?: string } | undefined;
  const role = String(user?.role ?? "").toUpperCase();
  const dashboardRole = path.startsWith("/dashboard/admin/") || path === "/dashboard/admin"
    ? "ADMIN"
    : path.startsWith("/dashboard/operator/") || path === "/dashboard/operator"
      ? "OPERATOR"
      : "CUSTOMER";
  const allowed = Boolean(user && role === dashboardRole);
  const destination = role === "ADMIN"
    ? "/admin/dashboard"
    : role === "OPERATOR"
      ? "/operator/dashboard"
      : user
        ? "/access-denied"
        : "/login";

  useEffect(() => {
    if (!isPending && !allowed) router.replace(destination);
  }, [isPending, allowed, destination, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-ivory md:flex-row">
      <aside className="z-40 flex min-h-0 shrink-0 flex-col gap-3 bg-primary p-3 text-ivory sm:p-4 md:sticky md:top-0 md:h-screen md:w-60 md:gap-6 md:p-5">
        <Link href="/" className="shrink-0 font-heading text-xl font-bold text-white">♻️ GreenLoop</Link>
        <nav className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-col md:overflow-x-visible md:overflow-y-auto md:px-0 md:pb-0">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm ${path === href ? "bg-secondary font-semibold text-[#1F1C17]" : "hover:bg-white/10"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-sage/30 pt-4 text-sm md:mt-auto md:block">
          <p className="font-semibold">{user?.name ?? "Customer"}</p>
          <p className="text-xs text-sage">Customer</p>
          <button type="button" className="mt-2 text-sand"
            onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>
            Sign out
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-3 border-t border-sage/30 pt-2 text-xs md:hidden">
          <span className="min-w-0 flex-1 truncate">{user?.name ?? "Customer"}</span>
          <button type="button" className="text-sand" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Sign out</button>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="z-30 flex shrink-0 items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur md:px-8">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">GreenLoop</p><p className="text-sm font-semibold text-earth">Customer workspace</p></div>
          <NotificationBell />
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex-1 p-4 md:p-8">{children}</div>
          <SiteFooter />
        </main>
      </div>
    </div>
  );
}
