"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

export default function PaymentResultPage() {
  const [message, setMessage] = useState("Checking your payment...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("result");
    const tranId = params.get("tran_id");

    // The address bar can be edited, so read the real status from the server
    fetchWithAuth("/payments/me")
      .then(({ data }) => {
        const payment = data.find((p: { sessionId: string }) => p.sessionId === tranId);
        if (payment?.status === "PAID") {
          setMessage(`Payment of ৳${payment.amount} successful. Transaction: ${payment.transactionId}`);
        } else if (payment?.status === "FAILED" && result === "cancelled") {
          setMessage("Payment cancelled. You can try again from your request details.");
        } else if (payment?.status === "FAILED" && result === "failed") {
          setMessage("Payment failed. You can try again from your request details.");
        } else {
          setMessage("Payment status is still being verified. Please don't start another payment yet.");
        }
      })
      .catch((e) => setMessage(e.message));
  }, []);

  return (
    <main className="mx-auto w-full max-w-xl min-w-0 space-y-4 px-4 py-8 sm:p-6">
      <p className="min-w-0 break-words rounded-2xl bg-white p-5 shadow-sm [overflow-wrap:anywhere] sm:p-6">{message}</p>
      <Link href="/dashboard" className="font-semibold text-emerald-600">Back to dashboard</Link>
    </main>
  );
}
