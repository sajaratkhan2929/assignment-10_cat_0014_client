"use client";

import { statusClass } from "@/components/status";
import { useCallback, useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Operator = { _id: string; name: string; isActive?: boolean };
type Request = {
  _id: string;
  requestNumber: string;
  customerName: string;
  items: { categoryName: string; estimatedWeight: number }[];
  pickupAddress: string;
  preferredDate: string;
  estimatedFee: number;
  status: string;
  assignedOperator?: string;
};

const box = "rounded-lg border border-slate-300 px-3 py-2 text-sm";
const card = "rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-3";
const green = "rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const red = "rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600";
const empty = { name: "", email: "", phone: "", password: "" };

export default function AdminDashboardPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [r, o] = await Promise.all([fetchWithAuth("/requests"), fetchWithAuth("/operators")]);
      setRequests(r.data);
      setOperators(o.data);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not load data");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const send = async (url: string, method: string, body: object) => {
    setBusy(true);
    setMessage("");
    try {
      const result = await fetchWithAuth(url, { method, body: JSON.stringify(body) });
      setMessage(result.message);
      await load();
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const addOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await send("/operators", "POST", form)) setForm(empty);
  };

  const reject = (id: string) => {
    const reason = prompt("Why are you rejecting this request?");
    if (reason) send(`/requests/${id}/reject`, "PATCH", { reason });
  };

  const active = operators.filter((o) => o.isActive !== false);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      {message && <p className="rounded-lg bg-slate-200 p-3 text-sm">{message}</p>}

      <form onSubmit={addOperator} className={card}>
        <h2 className="font-semibold">Create Operator ({operators.length} so far)</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(empty) as (keyof typeof empty)[]).map((key) => (
            <input
              key={key}
              className={box}
              required
              minLength={key === "password" || key === "phone" ? 8 : 2}
              type={key === "email" ? "email" : key === "password" ? "password" : "text"}
              autoComplete={key === "password" ? "new-password" : "off"}
              placeholder={key === "password" ? "Temporary password" : key[0].toUpperCase() + key.slice(1)}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          ))}
        </div>
        <button className={green} disabled={busy}>Create Operator</button>
      </form>

      <h2 className="font-semibold">Collection requests ({requests.length})</h2>
      {requests.map((r) => (
        <div key={r._id} className={card}>
          <p className="font-semibold">{r.requestNumber} <span className={statusClass(r.status)}>{r.status}</span></p>
          <p className="text-sm">{r.customerName}, {r.pickupAddress}, {r.preferredDate.slice(0, 10)}</p>
          <p className="text-sm">{r.items.map((i) => `${i.categoryName} ${i.estimatedWeight} kg`).join(", ")}</p>
          <p className="text-sm">Estimated fee: ৳{r.estimatedFee}</p>

          {["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status) && (
            <div className="flex flex-wrap gap-2">
              <select
                className={box}
                value={chosen[r._id] ?? r.assignedOperator ?? ""}
                onChange={(e) => setChosen({ ...chosen, [r._id]: e.target.value })}
              >
                <option value="">Select Operator</option>
                {active.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
              </select>
              <button
                type="button"
                className={green}
                disabled={busy || !(chosen[r._id] ?? r.assignedOperator)}
                onClick={() => send(`/requests/${r._id}/approve`, "PATCH", { operatorId: chosen[r._id] ?? r.assignedOperator })}
              >
                {r.status === "REQUESTED" ? "Approve" : "Reassign"}
              </button>
              <button type="button" className={red} disabled={busy} onClick={() => reject(r._id)}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
