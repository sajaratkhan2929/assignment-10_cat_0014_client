"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/services/auth-client";
import { useSession } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";

const links = [
  ["/dashboard", "Overview"],
  ["/dashboard/request-pickup", "Request pickup"],
  ["/dashboard/requests", "My requests"],
  ["/dashboard/payments", "Payments"],
  ["/notifications", "Notifications"],
  ["/dashboard/chat", "AI assistant"],
  ["/dashboard/profile", "My profile"],
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; name?: string } | undefined;
  const dashboardRole = path.startsWith("/dashboard/admin/") || path === "/dashboard/admin"
    ? "ADMIN"
    : path.startsWith("/dashboard/operator/") || path === "/dashboard/operator"
      ? "OPERATOR"
      : "CUSTOMER";
  const allowed = Boolean(user && user.role === dashboardRole);
  const destination = user?.role === "ADMIN"
    ? "/admin/dashboard"
    : user?.role === "OPERATOR"
      ? "/operator/dashboard"
      : user
        ? "/access-denied"
        : "/login";

  useEffect(() => {
    if (!isPending && !allowed) router.replace(destination);
  }, [isPending, allowed, destination, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;

  return (
    <div className="min-h-screen bg-ivory md:flex">
      <aside className="flex min-w-0 flex-col gap-4 bg-primary p-4 text-ivory sm:p-5 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:gap-6">
        <Link href="/" className="font-heading text-xl font-bold text-white">♻️ GreenLoop</Link>
        <nav className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-2 md:mx-0 md:flex-col md:overflow-visible md:px-0 md:pb-0">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm ${path === href ? "bg-secondary font-semibold text-[#1F1C17]" : "hover:bg-white/10"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sage/30 pt-4 text-sm md:mt-auto">
          <p className="font-semibold">{user?.name ?? "Customer"}</p>
          <p className="text-xs text-sage">Customer</p>
          <button type="button" className="mt-2 text-sand"
            onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>
            Sign out
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1"><header className="flex items-center justify-between border-b border-stone-200 bg-white/90 px-4 py-3 shadow-sm md:px-8"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">GreenLoop</p><p className="text-sm font-semibold text-earth">Customer workspace</p></div><NotificationBell /></header><div className="p-4 md:p-8">{children}</div></div>
    </div>
  );
}
