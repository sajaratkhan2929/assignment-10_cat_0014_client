"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

export default function AssignedRequestsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [message, setMessage] = useState("Loading...");
  useEffect(() => {
    fetchWithAuth("/requests/assigned")
      .then(({ data }) => { setJobs(data); setMessage(data.length ? "" : "No assigned requests."); })
      .catch((e) => setMessage(e.message));
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">Assigned requests</h1>
      <p className="text-sm text-slate-500">{message}</p>
      {jobs.map((j) => (
        <Link key={j._id} href={`/operator/requests/${j._id}`} className="block rounded-2xl border bg-white p-4 text-sm">
          <p className="font-semibold">{j.requestNumber} <span className={statusClass(j.status)}>{j.status}</span></p>
          <p>{j.customerName}, {j.pickupAddress}</p>
          <p>Preferred: {j.preferredDate.slice(0, 10)}, {j.timeSlot}</p>
          <p className="text-slate-500">{j.items.map((i: any) => `${i.categoryName} ${i.estimatedWeight} kg`).join(", ")}</p>
        </Link>
      ))}
    </div>
  );
}
