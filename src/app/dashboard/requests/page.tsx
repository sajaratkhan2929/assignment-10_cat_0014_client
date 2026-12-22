"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

const statuses = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "REJECTED", "CANCELLED"];

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [message, setMessage] = useState("Loading...");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [newest, setNewest] = useState(true);

  useEffect(() => {
    fetchWithAuth("/requests/me")
      .then(({ data }) => { setRequests(data); setMessage(""); })
      .catch((e) => setMessage(e.message));
  }, []);

  const shown = requests
    .filter((r) => r.requestNumber.toLowerCase().includes(search.trim().toLowerCase()) && (!status || r.status === status))
    .sort((a, b) => (newest ? 1 : -1) * b.createdAt.localeCompare(a.createdAt));
  const box = "rounded-xl border bg-white px-3 py-2 text-sm";

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4 md:p-8">
      <h1 className="text-2xl font-bold">My requests</h1>
      <div className="flex flex-wrap gap-2">
        <input className={box} aria-label="Search by request number" placeholder="Search request number" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={box} aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" className={box} onClick={() => setNewest(!newest)}>{newest ? "Newest first" : "Oldest first"}</button>
      </div>
      <p className="text-sm text-slate-500">{message || (shown.length === 0 && "No matching requests.")}</p>
      {shown.map((r) => (
        <Link key={r._id} href={`/dashboard/requests/${r._id}`} className="flex items-center justify-between gap-4 rounded-2xl border bg-white p-4">
          <div>
            <p className="font-semibold">{r.requestNumber}</p>
            <p className="text-sm text-slate-500">{r.createdAt.slice(0, 10)} · ৳{r.finalFee ?? r.estimatedFee}</p>
          </div>
          <span className={statusClass(r.status)}>{r.status}</span>
        </Link>
      ))}
    </main>
  );
}
