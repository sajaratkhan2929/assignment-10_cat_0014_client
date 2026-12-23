"use client";

import { statusClass } from "@/components/status";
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
    <main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
      <Link href="/dashboard" className="font-semibold text-emerald-600">&larr; Back to dashboard</Link>
      <h1 className="text-2xl font-bold text-slate-900">Payment History</h1>
      {message && <p className="break-words text-slate-500">{message}</p>}
      {payments.map((p) => (
        <div key={p._id} className="flex min-w-0 flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 text-sm text-slate-500">
            <p className="break-all font-semibold text-slate-900">{p.requestNumber}</p>
            <p className="break-words">৳{p.amount} · {p.method} · {new Date(p.paidAt || p.createdAt).toLocaleDateString()}</p>
            <details className="mt-2 min-w-0">
              <summary className="cursor-pointer font-semibold text-primary">View details</summary>
              <div className="mt-1 space-y-1 break-words">
                <p className="break-all">Transaction: {p.transactionId ?? "Not available"}</p>
                <p>Method: {p.method}</p>
                <p>Status: {p.status}</p>
                <p>{p.paidAt ? `Paid: ${new Date(p.paidAt).toLocaleString()}` : "Not paid yet"}</p>
              </div>
            </details>
          </div>
          <span className={`${statusClass(p.status)} shrink-0 self-start`}>{p.status}</span>
        </div>
      ))}
    </main>
  );
}
