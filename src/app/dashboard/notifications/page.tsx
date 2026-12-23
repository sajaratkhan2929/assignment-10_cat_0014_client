"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetchWithAuth("/requests/notifications/me")
      .then(({ data }) => { setItems(data); setMessage(data.length ? "" : "No notifications yet."); })
      .catch((e) => setMessage(e.message));
  }, []);

  return (
    <main className="mx-auto min-w-0 max-w-3xl space-y-3 p-4 sm:p-6 md:p-8">
      <button type="button" onClick={() => window.history.back()} className="text-sm font-semibold text-primary">Back</button>
      <h1 className="text-2xl font-bold">Notifications</h1>
      {message && <p className="break-words text-sm text-slate-500">{message}</p>}
      {items.map((n) => (
        <div key={n._id} className={`min-w-0 rounded-2xl border bg-white p-4 text-sm ${n.isRead ? "" : "border-l-4 border-l-primary font-semibold"}`}>
          <p className="break-words [overflow-wrap:anywhere]">{n.message}</p>
          <p className="mt-2 break-words text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</p>
        </div>
      ))}
    </main>
  );
}
