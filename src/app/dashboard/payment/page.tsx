"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type PaymentRecord = {
  sessionId: string;
  status: "PENDING" | "PAID" | "FAILED";
  amount: number;
  transactionId?: string;
};

export default function PaymentResultPage() {
  const [message, setMessage] = useState("Checking your payment...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("result");
    const tranId = params.get("tran_id");

    if (!tranId) {
      setMessage("We couldn't identify this payment. Please check your request details before trying again.");
      return;
    }

    let active = true;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const checkPayment = async () => {
      attempts += 1;

      try {
        const response = await fetchWithAuth("/payments/me");
        const payments = Array.isArray(response?.data) ? response.data as PaymentRecord[] : [];
        const payment = payments.find((item) => item.sessionId === tranId);

        if (!active) return;

        if (payment?.status === "PAID") {
          setMessage(`Payment of ৳${payment.amount} successful. Transaction: ${payment.transactionId || tranId}`);
          return;
        }

        if (payment?.status === "FAILED") {
          setMessage(
            result === "cancelled"
              ? "Payment cancelled. You can try again from your request details."
              : "Payment failed or was not completed. You can try again from your request details.",
          );
          return;
        }

        if (attempts >= 15) {
          setMessage("Your payment is still being verified. Please check your request details again in a moment; don't start another payment while this one is pending.");
          return;
        }

        setMessage("Your payment is being verified. This can take a few seconds...");
      } catch (error) {
        if (!active) return;
        if (attempts >= 15) {
          setMessage(error instanceof Error ? error.message : "We couldn't retrieve your payment status. Please check your request details before trying again.");
          return;
        }
      }

      if (active) timer = setTimeout(checkPayment, 2000);
    };

    void checkPayment();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-xl min-w-0 space-y-4 px-4 py-8 sm:p-6">
      <p className="min-w-0 break-words rounded-2xl bg-white p-5 shadow-sm [overflow-wrap:anywhere] sm:p-6">{message}</p>
      <Link href="/dashboard" className="font-semibold text-emerald-600">Back to dashboard</Link>
    </main>
  );
}
