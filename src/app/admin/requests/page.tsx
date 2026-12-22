"use client";

import { useEffect, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [message, setMessage] = useState("");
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
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const q = search.trim().toLowerCase();
  const shown = requests.filter((r) =>
    `${r.requestNumber} ${r.customerName}`.toLowerCase().includes(q) &&
    (!status || r.status === status) && (!payment || r.paymentStatus === payment));

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">Collection requests</h1>
      <div className="flex flex-wrap gap-2">
        <input className={box} aria-label="Search" placeholder="Request number or customer" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={box} aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["REQUESTED", "APPROVED", "SCHEDULED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "REJECTED", "CANCELLED"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={box} aria-label="Payment status" value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="">All payments</option>
          {["UNPAID", "PENDING", "PAID", "FAILED"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {message && <p className="rounded-xl bg-white p-3 text-sm">{message}</p>}
      {shown.length === 0 && <p className="text-sm text-slate-500">No matching requests.</p>}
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
    </div>
  );
}
