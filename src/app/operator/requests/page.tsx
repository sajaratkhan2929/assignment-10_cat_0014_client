"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

const PAGE_SIZE = 8;

export default function AssignedRequestsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [message, setMessage] = useState("Loading...");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchWithAuth("/requests/assigned")
      .then(({ data }) => { setJobs(data); setMessage(data.length ? "" : "No assigned requests."); })
      .catch((e) => setMessage(e.message));
  }, []);

  const box = "rounded-xl border bg-white px-3 py-2 text-sm";
  const q = search.trim().toLowerCase();
  const filtered = useMemo(() => jobs
    .filter((j) =>
      `${j.requestNumber} ${j.customerName} ${j.pickupAddress} ${(j.items ?? []).map((i: any) => i.categoryName).join(" ")}`.toLowerCase().includes(q) &&
      (!status || j.status === status))
    .sort((a, b) => {
      const difference = new Date(a.createdAt ?? a.preferredDate).getTime() - new Date(b.createdAt ?? b.preferredDate).getTime();
      return sort === "oldest" ? difference : -difference;
    }), [jobs, q, status, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, status, sort]);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Assigned requests</h1>
          <p className="text-sm text-slate-500">{filtered.length} matching requests</p>
        </div>
        <span className="text-xs text-slate-500">Page {currentPage} of {totalPages}</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <input className={`${box} min-w-0 w-full`} aria-label="Search assigned requests" placeholder="Search request, customer, address or category" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={`${box} min-w-0 w-full`} aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"].map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
        <select className={box} aria-label="Sort by request date" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      {message && <p className="text-sm text-slate-500">{message}</p>}
      {filtered.length === 0 && !message && <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">No matching assigned requests.</p>}
      {shown.map((j) => (
        <div key={j._id} className="flex flex-col gap-4 min-w-0 rounded-2xl border bg-white p-3 text-sm sm:p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="flex min-w-0 flex-wrap items-center gap-2 font-semibold"><span className="break-all">{j.requestNumber}</span><span className={statusClass(j.status)}>{j.status}</span></p>
            <p className="break-words">{j.customerName}, {j.pickupAddress}</p>
            <p>Preferred: {j.preferredDate.slice(0, 10)}, {j.timeSlot}</p>
            <p className="break-words text-slate-500">{j.items.map((i: any) => `${i.categoryName} ${i.estimatedWeight} kg`).join(", ")}</p>
          </div>
          <Link
            href={`/operator/requests/${j._id}`}
            className="inline-flex w-full shrink-0 items-center justify-center rounded-lg sm:w-auto bg-primary px-4 py-2.5 font-semibold text-white transition hover:opacity-90"
          >
            Manage Request
          </Link>
        </div>
      ))}
      {filtered.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3">
          <p className="text-sm text-slate-500">Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
          <div className="flex gap-2">
            <button className={box} disabled={currentPage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
            <button className={box} disabled={currentPage === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
