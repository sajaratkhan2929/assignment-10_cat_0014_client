"use client";

import ImageUpload from "@/components/ImageUpload";

import Link from "next/link";
import { useParams } from "next/navigation";

import { statusClass } from "@/components/status";
import { useCallback, useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Request = {
  _id: string;
  requestNumber: string;
  customerName: string;
  customerPhone?: string;
  pickupAddress: string;
  preferredDate: string;
  timeSlot: string;
  instructions?: string;
  items: { category: string; categoryName: string; estimatedWeight: number }[];
  status: string;
  finalFee?: number;
};

const box = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
const card = "min-w-0 space-y-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6";
const green = "rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white";

export default function OperatorDashboardPage() {
  const { id } = useParams<{ id: string }>();
  const [requests, setRequests] = useState<Request[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRequests((await fetchWithAuth("/requests/assigned")).data);
      setMessage("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const send = async (url: string, body: object) => {
    setMessage("");
    try {
      const result = await fetchWithAuth(url, { method: "PATCH", body: JSON.stringify(body) });
      setMessage(result.message);
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const schedule = (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    send(`/requests/${id}/schedule`, Object.fromEntries(new FormData(e.currentTarget)));
  };

  const collect = (e: React.FormEvent<HTMLFormElement>, r: Request) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const weights = Object.fromEntries(r.items.map((i) => [i.category, Number(data.get(i.category))]));
    if (confirm("Save these weights? They cannot be changed later.")) {
      send(`/requests/${r._id}/collect`, { weights, notes: data.get("notes"), proofImageUrl: data.get("proofImageUrl") || undefined });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Manage request</h1>
      {message && <p className="rounded-lg bg-slate-200 p-3 text-sm">{message}</p>}
      <Link href="/operator/requests" className="text-sm font-semibold text-primary">Back to assigned requests</Link>

      {loading ? <p className="text-sm text-slate-500" role="status">Loading request...</p> : requests.filter((r) => r._id === id).length === 0 ? <p className="rounded-xl border bg-white p-4 text-sm text-slate-600" role="status">Request not found or it is not assigned to your account.</p> : requests.filter((r) => r._id === id).map((r) => (
        <div key={r._id} className={card}>
          <p className="min-w-0 break-words font-semibold">{r.requestNumber} <span className={statusClass(r.status)}>{r.status}</span></p>
          <p className="break-words text-sm [overflow-wrap:anywhere]">{r.customerName} {r.customerPhone}, {r.pickupAddress}</p>
          <p className="text-sm">Preferred: {r.preferredDate.slice(0, 10)}, {r.timeSlot}</p>
          <p className="break-words text-sm">{r.items.map((i) => `${i.categoryName} ${i.estimatedWeight} kg`).join(", ")}</p>
          {r.instructions && <p className="break-words text-sm [overflow-wrap:anywhere]">Note: {r.instructions}</p>}
          {r.finalFee !== undefined && <p className="font-semibold">Final fee: ৳{r.finalFee}</p>}

          {["APPROVED", "SCHEDULED"].includes(r.status) && (
            <form onSubmit={(e) => schedule(e, r._id)} className="grid gap-2 sm:grid-cols-3">
              <input className={box} type="date" name="confirmedDate" required
                min={new Date().toLocaleDateString("en-CA")} defaultValue={r.preferredDate.slice(0, 10)} />
              <select className={box} name="confirmedTimeSlot" defaultValue={r.timeSlot}>
                <option>9 AM - 12 PM</option>
                <option>12 PM - 3 PM</option>
                <option>3 PM - 6 PM</option>
              </select>
              <button className={green}>Confirm schedule</button>
            </form>
          )}

          {r.status === "COLLECTED" && r.finalFee !== undefined && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm text-slate-600">Calculated from actual collected weight × saved category price.</p>
              <p className="my-2 text-xl font-bold">Final fee: ৳{r.finalFee.toFixed(2)}</p>
              <button type="button" onClick={() => send(`/requests/${r._id}/confirm-fee`, {})} className={green}>Confirm final fee & notify customer</button>
            </div>
          )}

          {r.status === "SCHEDULED" && (
            <form onSubmit={(e) => collect(e, r)} className="space-y-2">
              {r.items.map((i) => (
                <label key={i.category} className="block text-sm">
                  {i.categoryName} actual kg
                  <input className={box} type="number" name={i.category} min="0" step="0.1" required />
                </label>
              ))}
              <textarea className={box} name="notes" placeholder="Collection notes (optional)" />
              <ImageUpload name="proofImageUrl" label="Collection proof photo (optional)" />
              <button className={green}>Save collection</button>
            </form>
          )}

          {r.status === "PAID" && <Link href="/operator/recycling" className="font-semibold text-primary underline">Record recycling</Link>}
        </div>
      ))}
    </div>
  );
}
