"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Payment = {
  _id: string;
  requestNumber: string;
  amount: number;
  status: "PENDING" | "PAID" | "FAILED";
  method: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
};

const colors = {
  PAID: "bg-emerald-100 text-emerald-700",
  PENDING: "bg-amber-100 text-amber-700",
  FAILED: "bg-red-100 text-red-700",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [message, setMessage] = useState("Loading payments...");

  useEffect(() => {
    fetchWithAuth("/payments/me")
      .then(({ data }) => {
        setPayments(data);
        setMessage(data.length ? "" : "No payments yet.");
      })
      .catch((e) => setMessage(e.message));
  }, []);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <Link href="/dashboard" className="font-semibold text-emerald-600">&larr; Back to dashboard</Link>
      <h1 className="text-2xl font-bold text-slate-900">Payment History</h1>
      {message && <p className="text-slate-500">{message}</p>}
      {payments.map((p) => (
        <div key={p._id} className="flex items-start justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm">
          <div className="min-w-0 text-sm text-slate-500">
            <p className="font-semibold text-slate-900">{p.requestNumber}</p>
            <p>৳{p.amount} · {p.method} · {new Date(p.paidAt || p.createdAt).toLocaleDateString()}</p>
            {p.transactionId && <p className="break-all">Transaction: {p.transactionId}</p>}
          </div>
          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${colors[p.status]}`}>{p.status}</span>
        </div>
      ))}
    </main>
  );
}
