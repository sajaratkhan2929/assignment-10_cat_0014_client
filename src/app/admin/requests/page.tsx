"use client";

import { useEffect, useMemo, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

const PAGE_SIZE = 8;

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setMessage("");
    try {
      const [r, o] = await Promise.all([fetchWithAuth("/requests"), fetchWithAuth("/operators")]);
      setRequests(r.data);
      setOperators(o.data);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to load collection requests.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const send = async (r: any) => {
    const operatorId = assignments[r._id] || String(r.assignedOperator || "");
    if (!operatorId) {
      setMessage("Please select an Operator first.");
      return;
    }
    setBusyId(r._id);
    try {
      const result = await fetchWithAuth(`/requests/${r._id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ operatorId }),
      });
      setMessage(result.message || (r.status === "REQUESTED" ? "Request approved and Operator assigned." : "Operator reassigned."));
      setAssignments((current) => { const next = { ...current }; delete next[r._id]; return next; });
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusyId("");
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

  const getOperator = (r: any) => {
    const id = String(r.assignedOperator?._id || r.assignedOperator?.id || r.assignedOperator || "");
    return operators.find((o) => String(o._id || o.id) === id);
  };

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
      {loading && <p className="rounded-xl border bg-white p-5 text-sm text-slate-600" role="status">Loading collection requests...</p>}
      {message && <p className="rounded-xl bg-white p-3 text-sm" role="status">{message}</p>}
      {!loading && !message && shown.length === 0 && <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">No matching requests.</p>}
      {shown.map((r) => {
        const assigned = getOperator(r);
        const assignedOperatorId = String(r.assignedOperator?._id || r.assignedOperator?.id || r.assignedOperator || "");
        const selectedOperator = assignments[r._id] ?? assignedOperatorId;
        const photos = [...(r.items ?? []).map((i: any) => i.imageUrl), r.proofImageUrl].filter(Boolean);
        return (
          <div key={r._id} className="min-w-0 space-y-3 rounded-2xl border bg-white p-4 text-sm [overflow-wrap:anywhere] sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 break-words font-semibold">{r.requestNumber}, {r.customerName}</p>
              <span className={statusClass(r.status)}>{r.status}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
              <span>Operator: <strong className="text-slate-900">{assigned?.name || (r.assignedOperator ? "Assigned (name unavailable)" : "Not assigned")}</strong></span>
              {assigned?.email && <span>{assigned.email}</span>}
            </div>
            {photos.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {photos.map((src: string, index: number) => (
                  <a key={src + index} href={src} target="_blank" rel="noreferrer" className="group block">
                    <img src={src} alt={index === photos.length - 1 && r.proofImageUrl ? "Collection proof" : `Waste photo ${index + 1}`} className="h-24 w-24 rounded-lg border object-cover transition group-hover:opacity-80 sm:h-28 sm:w-28" loading="lazy" />
                    <span className="mt-1 block text-xs text-primary underline">{index === photos.length - 1 && r.proofImageUrl ? "Collection proof" : `Waste photo ${index + 1}`} · Open</span>
                  </a>
                ))}
              </div>
            )}
            <details>
              <summary className="cursor-pointer font-semibold text-primary">View details</summary>
              <div className="mt-2 min-w-0 space-y-1 break-words [overflow-wrap:anywhere]">
                <p>{r.customerEmail} {r.customerPhone}</p>
                <p>{r.pickupAddress}, {r.serviceArea?.name}</p>
                <p>Preferred: {String(r.preferredDate).slice(0, 10)}, {r.timeSlot}</p>
                {(r.items ?? []).map((i: any) => (
                  <p key={i.category}>{i.categoryName}: estimated {i.estimatedWeight} kg, actual {i.actualWeight ?? "-"} kg, recyclable {i.recyclableWeight ?? "-"} kg, non-recyclable {i.nonRecyclableWeight ?? "-"} kg, center {i.centerName || "Not selected"}, notes {i.processingNotes || "None"}, processing {i.processingStatus || "PENDING"}</p>
                ))}
                <p>Fee: ৳{r.finalFee ?? r.estimatedFee}, payment {r.paymentStatus}</p>
                {r.rejectionReason && <p>Rejected: {r.rejectionReason}</p>}
              </div>
            </details>
            {["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status) && (
              <button
                type="button"
                disabled={busyId === r._id}
                className={`${box} w-full text-red-700 disabled:opacity-50 sm:w-auto`}
                onClick={async () => {
                  if (!window.confirm(`Cancel ${r.requestNumber}? This cannot be undone.`)) return;
                  setBusyId(r._id);
                  try {
                    const result = await fetchWithAuth(`/requests/${r._id}/admin-cancel`, { method: "PATCH" });
                    setMessage(result.message || "Request cancelled.");
                    await load();
                  } catch (e) {
                    setMessage(e instanceof Error ? e.message : "Something went wrong");
                  } finally {
                    setBusyId("");
                  }
                }}
              >
                {busyId === r._id ? "Processing..." : "Cancel request"}
              </button>
            )}
            {["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status) && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <select
                  className={`${box} w-full min-w-0 sm:w-auto`}
                  aria-label={`Select Operator for ${r.requestNumber}`}
                  value={selectedOperator}
                  onChange={(e) => setAssignments((current) => ({ ...current, [r._id]: e.target.value }))}
                >
                  <option value="">Choose an Operator</option>
                  {operators.filter((o) => o.isActive !== false).map((o) => <option key={o._id || o.id} value={o._id || o.id}>{o.name}</option>)}
                </select>
                <button type="button" disabled={!selectedOperator || selectedOperator === assignedOperatorId || busyId === r._id} className={`${box} !min-w-32 !bg-emerald-700 !text-white font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:!bg-slate-300 disabled:!text-slate-700 disabled:opacity-100`} onClick={() => send(r)}>
                  {busyId === r._id ? "Saving..." : r.status === "REQUESTED" ? "Approve & Assign" : "Save Operator"}
                </button>
                <button
                  type="button"
                  disabled={busyId === r._id}
                  className={`${box} text-red-700 disabled:opacity-50`}
                  onClick={async () => {
                    const reason = window.prompt("Why are you rejecting this request?");
                    if (!reason?.trim()) return;
                    setBusyId(r._id);
                    try {
                      const result = await fetchWithAuth(`/requests/${r._id}/reject`, {
                        method: "PATCH",
                        body: JSON.stringify({ reason: reason.trim() }),
                      });
                      setMessage(result.message || "Request rejected.");
                      await load();
                    } catch (e) {
                      setMessage(e instanceof Error ? e.message : "Unable to reject this request.");
                    } finally {
                      setBusyId("");
                    }
                  }}
                >
                  {busyId === r._id ? "Processing..." : "Reject"}
                </button>
              </div>
            )}
          </div>
        );
      })}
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
