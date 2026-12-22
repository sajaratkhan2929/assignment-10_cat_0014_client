"use client";

import { useEffect, useMemo, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

const PAGE_SIZE = 8;

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const load = () => Promise.all([fetchWithAuth("/requests"), fetchWithAuth("/operators")])
    .then(([r, o]) => { setRequests(r.data); setOperators(o.data); })
    .catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  const send = async (url: string, method: string, body?: object) => {
    try {
      setMessage((await fetchWithAuth(url, { method, body: body && JSON.stringify(body) })).message);
      await load();
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
      return false;
    }
  };

  const box = "rounded-xl border bg-white px-3 py-2 text-sm";
  const q = search.trim().toLowerCase();
  const filtered = useMemo(() => requests
    .filter((r) =>
      `${r.requestNumber} ${r.customerName} ${r.customerEmail ?? ""} ${r.pickupAddress ?? ""}`.toLowerCase().includes(q) &&
      (!status || r.status === status) &&
      (!payment || r.paymentStatus === payment))
    .sort((a, b) => {
      const difference = new Date(a.createdAt ?? a.preferredDate).getTime() - new Date(b.createdAt ?? b.preferredDate).getTime();
      return sort === "oldest" ? difference : -difference;
    }), [requests, q, status, payment, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, status, payment, sort]);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Collection requests</h1>
          <p className="text-sm text-slate-500">{filtered.length} matching requests</p>
        </div>
        <span className="text-xs text-slate-500">Page {currentPage} of {totalPages}</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <input className={box} aria-label="Search requests" placeholder="Search request, customer, email or address" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={box} aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All request statuses</option>
          {["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "REJECTED", "CANCELLED"].map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
        <select className={box} aria-label="Payment status" value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="">All payment statuses</option>
          {["UNPAID", "PENDING", "PAID", "FAILED"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className={box} aria-label="Sort by request date" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      {message && <p className="rounded-xl bg-white p-3 text-sm">{message}</p>}
      {shown.length === 0 && <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">No matching requests.</p>}
      {shown.map((r) => (
        <div key={r._id} className="space-y-2 rounded-2xl border bg-white p-4 text-sm">
          <p className="font-semibold">{r.requestNumber}, {r.customerName} <span className={statusClass(r.status)}>{r.status}</span></p>
          <details>
            <summary className="cursor-pointer font-semibold text-primary">View details</summary>
            <p>{r.customerEmail} {r.customerPhone}</p>
            <p>{r.pickupAddress}, {r.serviceArea?.name}</p>
            <p>Preferred: {r.preferredDate.slice(0, 10)}, {r.timeSlot}</p>
            {r.items.map((i: any) => (
              <p key={i.category}>{i.categoryName}: estimated {i.estimatedWeight} kg, actual {i.actualWeight ?? "-"} kg, recyclable {i.recyclableWeight ?? "-"} kg, non-recyclable {i.nonRecyclableWeight ?? "-"} kg</p>
            ))}
            <p>Fee: ৳{r.finalFee ?? r.estimatedFee}, payment {r.paymentStatus}</p>
            {[...r.items.map((i: any) => i.imageUrl), r.proofImageUrl].filter(Boolean).map((src: string) => (
              <a key={src} href={src} target="_blank" rel="noreferrer" className="mr-3 underline">View photo</a>
            ))}
            {r.rejectionReason && <p>Rejected: {r.rejectionReason}</p>}
          </details>
          {["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status) && (
            <div className="flex flex-wrap gap-2">
              <select className={box} aria-label="Assign Operator" value="" onChange={(e) => send(`/requests/${r._id}/approve`, "PATCH", { operatorId: e.target.value })}>
                <option value="" disabled>{r.assignedOperator ? "Reassign Operator" : "Approve and assign"}</option>
                {operators.filter((o) => o.isActive !== false).map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
              </select>
              <button type="button" className={`${box} text-red-700`} onClick={() => {
                const reason = window.prompt("Why are you rejecting this request?");
                if (reason) send(`/requests/${r._id}/reject`, "PATCH", { reason });
              }}>Reject</button>
            </div>
          )}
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
