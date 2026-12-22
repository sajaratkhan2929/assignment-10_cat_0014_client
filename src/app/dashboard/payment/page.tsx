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
        } else if (result === "cancelled") {
          setMessage("Payment cancelled. You can try again from your dashboard.");
        } else if (result === "failed") {
          setMessage("Payment failed. You can try again from your dashboard.");
        } else {
          setMessage("Payment is not confirmed yet. Please don't pay again until you check with us.");
        }
      })
      .catch((e) => setMessage(e.message));
  }, []);

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <p className="break-words rounded-2xl bg-white p-6 shadow-sm">{message}</p>
      <Link href="/dashboard" className="font-semibold text-emerald-600">Back to dashboard</Link>
    </main>
  );
}
