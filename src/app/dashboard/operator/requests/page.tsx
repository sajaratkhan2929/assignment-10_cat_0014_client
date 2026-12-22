"use client";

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
const card = "space-y-3 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm";
const green = "rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white";

export default function OperatorDashboardPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setRequests((await fetchWithAuth("/requests/assigned")).data);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not load requests");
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
      send(`/requests/${r._id}/collect`, { weights, notes: data.get("notes") });
    }
  };

  const complete = (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    send(`/requests/${id}/complete`, {
      centerName: data.get("centerName"),
      recycledWeight: Number(data.get("recycledWeight")),
      notes: data.get("notes"),
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Operator Dashboard</h1>
      {message && <p className="rounded-lg bg-slate-200 p-3 text-sm">{message}</p>}
      {requests.length === 0 && <p>No assigned requests.</p>}

      {requests.map((r) => (
        <div key={r._id} className={card}>
          <p className="font-semibold">{r.requestNumber} · {r.status}</p>
          <p className="text-sm">{r.customerName} {r.customerPhone}, {r.pickupAddress}</p>
          <p className="text-sm">Preferred: {r.preferredDate.slice(0, 10)}, {r.timeSlot}</p>
          <p className="text-sm">{r.items.map((i) => `${i.categoryName} ${i.estimatedWeight} kg`).join(", ")}</p>
          {r.instructions && <p className="text-sm">Note: {r.instructions}</p>}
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

          {r.status === "SCHEDULED" && (
            <form onSubmit={(e) => collect(e, r)} className="space-y-2">
              {r.items.map((i) => (
                <label key={i.category} className="block text-sm">
                  {i.categoryName} actual kg
                  <input className={box} type="number" name={i.category} min="0" step="0.1" required />
                </label>
              ))}
              <textarea className={box} name="notes" placeholder="Collection notes (optional)" />
              <button className={green}>Save collection</button>
            </form>
          )}

          {r.status === "PAID" && (
            <form onSubmit={(e) => complete(e, r._id)} className="space-y-2">
              <input className={box} name="centerName" placeholder="Recycling center name" minLength={2} required />
              <input className={box} type="number" name="recycledWeight" placeholder="Recycled kg" min="0" step="0.1" required />
              <textarea className={box} name="notes" placeholder="Recycling notes (optional)" />
              <button className={green}>Mark completed</button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}
