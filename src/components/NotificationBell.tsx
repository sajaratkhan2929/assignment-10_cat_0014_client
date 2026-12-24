"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";
import { useSession } from "@/lib/auth-client";

export default function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const href = role === "ADMIN"
    ? "/admin/notifications"
    : role === "OPERATOR"
      ? "/operator/notifications"
      : "/dashboard/notifications";

  const refresh = useCallback(async () => {
    try {
      const response = await fetchWithAuth("/requests/notifications/unread-count");
      setUnread(Number(response.data?.count ?? 0));
    } catch {
      // Keep the dashboard usable if notifications are temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    if (!session?.user?.id) {
      setUnread(0);
      return;
    }

    void refresh();
    const interval = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh, session?.user?.id, pathname]);

  return (
    <Link
      href={href}
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-primary shadow-sm transition hover:border-primary/30 hover:bg-sage/30"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </svg>
      {unread > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
