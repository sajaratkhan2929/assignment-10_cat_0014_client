"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";
import { fetchWithAuth } from "@/services/api";

type NotificationItem = {
  _id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [message, setMessage] = useState("Loading notifications...");

  useEffect(() => {
    fetchWithAuth("/requests/notifications/me")
      .then(({ data }) => {
        const notifications = Array.isArray(data) ? data : [];
        setItems(notifications);
        setMessage(notifications.length ? "" : "You're all caught up. No notifications yet.");
      })
      .catch((error) => setMessage(error instanceof Error ? error.message : "Could not load notifications."));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F1]">
      <PublicNav />
      <main className="mx-auto min-h-[65vh] w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto min-w-0 max-w-3xl">
          <Link href="/" className="text-sm font-semibold text-[#36583E] hover:underline">← Back to GreenLoop</Link>
          <div className="mt-5 min-w-0 rounded-3xl border border-[#E4E7DF] bg-white p-4 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EFE4] text-xl">♧</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#71816F]">Your updates</p>
                <h1 className="text-2xl font-extrabold text-[#243B2C]">Notifications</h1>
              </div>
            </div>
            {message && <p className="mt-6 rounded-2xl bg-[#F4F6F0] p-4 text-sm text-[#59645A]">{message}</p>}
            <div className="mt-6 space-y-3">
              {items.map((notification) => (
                <article key={notification._id} className={`rounded-2xl border p-4 ${notification.isRead ? "border-[#E8EBE5] bg-white" : "border-[#C9D9C3] bg-[#F5F8F2]"}`}>
                  <p className="min-w-0 break-words text-sm leading-6 text-[#344638] [overflow-wrap:anywhere]">{notification.message}</p>
                  <p className="mt-2 break-words text-xs text-[#7A8578] [overflow-wrap:anywhere]">{new Date(notification.createdAt).toLocaleString()}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
