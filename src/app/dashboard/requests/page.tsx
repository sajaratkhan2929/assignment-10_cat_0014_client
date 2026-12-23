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
  const box = "w-full min-w-0 rounded-xl border bg-white px-3 py-2 text-sm sm:w-auto";

  return (
    <main className="mx-auto max-w-4xl min-w-0 space-y-4 p-3 sm:p-4 md:p-8">
      <h1 className="text-2xl font-bold">My requests</h1>
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
        <input className={box} aria-label="Search by request number" placeholder="Search request number" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={box} aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" className={box} onClick={() => setNewest(!newest)}>{newest ? "Newest first" : "Oldest first"}</button>
      </div>
      <p className="break-words text-sm text-slate-500">{message || (shown.length === 0 && "No matching requests.")}</p>
      {shown.map((r) => (
        <Link key={r._id} href={`/dashboard/requests/${r._id}`} className="flex min-w-0 flex-col gap-3 rounded-2xl border bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
          <div className="min-w-0">
            <p className="break-all font-semibold">{r.requestNumber}</p>
            <p className="break-words text-sm text-slate-500">{r.createdAt.slice(0, 10)} · ৳{r.finalFee ?? r.estimatedFee}</p>
          </div>
          <span className={`${statusClass(r.status)} max-w-full self-start whitespace-normal break-words sm:self-auto`}>{r.status}</span>
        </Link>
      ))}
    </main>
  );
}
