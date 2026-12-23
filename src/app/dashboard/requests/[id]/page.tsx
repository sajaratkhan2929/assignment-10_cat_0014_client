"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

const steps = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];
const day = (value?: string) => value?.slice(0, 10) ?? "Not yet";

export default function RequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [r, setRequest] = useState<any>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  const load = () => fetchWithAuth(`/requests/${id}`).then(({ data }) => setRequest(data)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  const act = async (path: string, method: string) => {
    try {
      setError("");
      if (path.includes("/payments/checkout/")) setPaying(true);
      const result = await fetchWithAuth(path, { method });
      if (result.url) window.location.href = result.url;
      else await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setPaying(false);
    }
  };

  if (!r) return <p className="p-6">{error || "Loading..."}</p>;
  const reached = steps.indexOf(r.status);
  const card = "rounded-2xl border bg-white p-5 text-sm";
  const rows = [
    ["Pickup address", r.pickupAddress],
    ["Preferred pickup", `${day(r.preferredDate)}, ${r.timeSlot}`],
    ["Scheduled pickup", r.confirmedDate ? `${day(r.confirmedDate)}, ${r.confirmedTimeSlot}` : "Not yet"],
    ["Operator", r.operator ? [r.operator.name, r.operator.phone].filter(Boolean).join(", ") : "Not assigned"],
    ["Estimated fee", `৳${r.estimatedFee}`],
    ["Final fee", r.finalFee != null ? `৳${r.finalFee}` : "After collection"],
    ["Payment", r.paymentStatus],
    ["Collection notes", r.collectionNotes || "None"],
    ["Recycling", r.items.some((i: any) => i.recyclableWeight != null) ? r.items.map((i: any) => `${i.categoryName}: ${i.recyclableWeight ?? 0} kg recyclable, ${i.nonRecyclableWeight ?? 0} kg non-recyclable; center: ${i.centerName || "Not selected"}; notes: ${i.processingNotes || "None"}; status: ${i.processingStatus || "PENDING"}`).join(" | ") : "Not processed yet"],
    ...(r.rejectionReason ? [["Rejection reason", r.rejectionReason]] : []),
  ];

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4 md:p-8">
      <Link href="/dashboard/requests" className="text-sm font-semibold text-primary">Back to my requests</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="break-all text-2xl font-bold">{r.requestNumber}</h1>
        <span className={statusClass(r.status)}>{r.status}</span>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      {reached >= 0 && (
        <ol className={`${card} grid grid-cols-2 gap-3 sm:grid-cols-6`}>
          {steps.map((s, i) => (
            <li key={s} className={`border-t-4 pt-2 text-xs ${i <= reached ? "border-primary font-semibold" : "text-slate-500"}`}>
              {s.replace("_", " ")}
            </li>
          ))}
        </ol>
      )}
      <div className={card}>
        {r.items.map((i: any) => (
          <p key={i.category} className="flex flex-col gap-1 py-1 sm:flex-row sm:items-start sm:justify-between">
            <span className="break-words">{i.categoryName} (৳{i.unitPrice}/kg)</span>
            <span className="break-words sm:text-right">Estimated {i.estimatedWeight} kg, actual {i.actualWeight != null ? `${i.actualWeight} kg` : "not yet"}</span>
          </p>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[...r.items.map((i: any) => i.imageUrl), r.proofImageUrl].filter(Boolean).map((src: string) => (
          <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt="Waste or collection photo" className="h-24 rounded-xl object-cover" /></a>
        ))}
      </div>
      <dl className={card}>
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 border-b py-2 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <dt className="text-slate-500 sm:w-36 sm:shrink-0">{label}</dt><dd className="min-w-0 break-words text-left sm:flex-1 sm:text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {r.status === "AWAITING_PAYMENT" && (
        <button type="button" disabled={paying} onClick={() => act(`/payments/checkout/${r._id}`, "POST")} className="rounded-xl bg-primary px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60">{paying ? "Connecting to payment..." : `Pay ৳${r.finalFee}`}</button>
      )}
      {["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status) && (
        <button type="button" onClick={() => window.confirm("Cancel this request?") && act(`/requests/${r._id}/cancel`, "PATCH")} className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-700">Cancel request</button>
      )}
    </main>
  );
}
