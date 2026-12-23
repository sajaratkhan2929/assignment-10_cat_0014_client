"use client";

import { useSession } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";

export default function DashboardHeader() {
  const { data: session } = useSession();
  const user = session?.user as { name?: string; role?: string } | undefined;
  const role = user?.role === "ADMIN" ? "Admin workspace" : user?.role === "OPERATOR" ? "Operator workspace" : "Customer workspace";

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white px-5 py-4 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">GreenLoop</p>
        <p className="mt-1 text-sm font-semibold text-earth">{role}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-earth">{user?.name ?? "Welcome"}</p>
          <p className="text-xs text-stone-500">Good to see you</p>
        </div>
        <NotificationBell />
      </div>
    </header>
  );
}
