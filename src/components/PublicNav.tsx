"use client";

import Link from "next/link";
import { authClient } from "@/services/auth-client";
import NotificationBell from "@/components/NotificationBell";

const links = [["/", "Home"], ["/about", "About Us"], ["/services", "Services"], ["/waste-categories", "Categories"]];

export default function PublicNav() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;
  const dashboard = user?.role === "ADMIN" ? "/admin/dashboard" : user?.role === "OPERATOR" ? "/operator/dashboard" : "/dashboard";

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FFFEFA]/95 shadow-sm backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-7 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="mr-auto inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#243B2C]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E3EBDD] text-2xl">♻</span>
          GreenLoop
        </Link>
        <div className="order-3 flex w-full items-center justify-center gap-5 overflow-x-auto whitespace-nowrap text-sm font-medium text-stone-600 sm:order-none sm:w-auto sm:justify-start">
          {links.map(([href, label]) => <Link key={href} href={href} className="transition hover:text-[#36583E]">{label}</Link>)}
        </div>
        {user ? (
          <div className="flex items-center gap-3">
            <Link href={dashboard} className="rounded-full bg-[#E8EFE4] px-4 py-2 text-sm font-semibold text-[#294532] transition hover:bg-[#D9E6D4]">Dashboard</Link>
            <NotificationBell />
            <details className="group relative">
              <summary className="flex max-w-44 cursor-pointer list-none items-center gap-2 rounded-full border border-stone-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#294532] shadow-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DCE8D6] text-xs font-bold">{(user.name || "U").slice(0, 1).toUpperCase()}</span>
                <span className="truncate">{user.name || "My account"}</span>
                <span className="text-xs text-stone-400">▾</span>
              </summary>
              <div className="absolute right-0 mt-3 w-60 rounded-2xl border border-stone-200 bg-white p-3 shadow-xl">
                <p className="break-all px-2 pb-3 text-xs text-stone-500">{user.email}</p>
                <Link href="/dashboard/profile" className="block rounded-xl px-3 py-2 text-sm hover:bg-stone-50">My profile</Link>
                <Link href="/dashboard/notifications" className="block rounded-xl px-3 py-2 text-sm hover:bg-stone-50">Notifications</Link>
                <button type="button" className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Log out</button>
              </div>
            </details>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-[#294532] transition hover:bg-[#E8EFE4]">Log in</Link>
            <Link href="/register" className="rounded-full bg-[#36583E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#294532]">Get started</Link>
          </div>
        )}
      </nav>
    </header>
  );
}
