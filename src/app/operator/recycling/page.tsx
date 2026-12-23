"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

export default function RecyclingPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [centers, setCenters] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  const load = () => fetchWithAuth("/requests/assigned")
    .then(({ data }) => setJobs(data.filter((j: any) => ["PAID", "COMPLETED"].includes(j.status))))
    .catch((e) => setMessage(e.message));
  useEffect(() => {
    load();
    fetchWithAuth("/admin/recycling-centers").then(({ data }) => setCenters(data.filter((c: any) => c.isActive !== false))).catch((e) => setMessage(e.message));
  }, []);

  const send = async (url: string, body: object) => {
    try {
      setMessage((await fetchWithAuth(url, { method: "PATCH", body: JSON.stringify(body) })).message);
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const save = (e: React.FormEvent<HTMLFormElement>, id: string, category: string) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    send(`/requests/${id}/recycle`, {
      category,
      recyclableWeight: Number(f.get("yes")),
      nonRecyclableWeight: Number(f.get("no")),
      centerId: String(f.get("center") || "") || undefined,
      notes: String(f.get("notes") || "") || undefined,
    });
  };
  const box = "w-full rounded-xl border bg-white px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">Recycling</h1>
      {message && <p className="rounded-xl bg-white p-3 text-sm">{message}</p>}
      {jobs.length === 0 && <p className="text-sm text-slate-500">Paid requests appear here.</p>}
      {jobs.map((j) => (
        <section key={j._id} className="space-y-3 rounded-2xl border bg-white p-4 text-sm">
          <h2 className="flex min-w-0 flex-wrap items-center gap-2 font-semibold"><span className="break-all">{j.requestNumber}</span><span className={statusClass(j.status)}>{j.status}</span></h2>
          {j.items.map((i: any) => (
            <div key={i.category} className="border-t pt-3">
              <p className="mb-2 break-words">{i.categoryName}: {i.actualWeight} kg collected, {i.processingStatus ?? "PENDING"}</p>
              {i.processingStatus === "PROCESSED" && <p className="mb-2 break-words text-slate-600">Recyclable {i.recyclableWeight} kg · Non-recyclable {i.nonRecyclableWeight} kg · Center: {i.centerName || "Not selected"} · Notes: {i.processingNotes || "None"}</p>}
              {j.status === "PAID" ? (
                <form onSubmit={(e) => save(e, j._id, i.category)} className="grid gap-2 sm:grid-cols-2">
                  <input className={box} type="number" name="yes" min="0" step="any" placeholder="Recyclable kg" defaultValue={i.recyclableWeight} required />
                  <input className={box} type="number" name="no" min="0" step="any" placeholder="Non-recyclable kg" defaultValue={i.nonRecyclableWeight} required />
                  <select className={box} name="center" aria-label="Recycling center" defaultValue={i.centerId ?? ""}>
                    <option value="">No recycling center</option>
                    {centers
                      .filter((c) => !Array.isArray(c.acceptedCategories) || c.acceptedCategories.length === 0 || c.acceptedCategories.some((category: any) => String(category._id ?? category) === String(i.category)))
                      .map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                  <input className={box} name="notes" placeholder="Processing notes" defaultValue={i.processingNotes} />
                  <button className="rounded-xl bg-primary px-3 py-2 font-semibold text-white">Save {i.categoryName}</button>
                </form>
              ) : i.recyclableWeight != null && <p className="text-slate-500">Recyclable {i.recyclableWeight} kg, non-recyclable {i.nonRecyclableWeight} kg</p>}
            </div>
          ))}
          {j.status === "PAID" && j.items.every((i: any) => i.processingStatus === "PROCESSED") && (
            <button type="button" onClick={() => send(`/requests/${j._id}/complete`, {})} className="w-full rounded-xl bg-primary px-4 py-2 font-semibold text-white sm:w-auto">Mark request completed</button>
          )}
        </section>
      ))}
    </div>
  );
}
