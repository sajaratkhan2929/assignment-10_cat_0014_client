"use client";

import { useEffect, useState } from "react";
import { statusClass } from "@/components/status";
import { fetchWithAuth } from "@/services/api";

export default function OperatorsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const load = () => Promise.all([fetchWithAuth("/requests"), fetchWithAuth("/operators")])
    .then(([r, o]) => { setRequests(r.data); setOperators(o.data); })
    .catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  const send = async (url: string, method: string, body?: object) => {
    try {
      setMessage((await fetchWithAuth(url, { method, body: body && JSON.stringify(body) })).message);
      await load();
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
      return false;
    }
  };
  const box = "rounded-xl border bg-white px-3 py-2 text-sm";
  const create = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await send("/operators", "POST", Object.fromEntries(new FormData(form)))) form.reset();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">Operators</h1>
      {message && <p className="rounded-xl bg-white p-3 text-sm">{message}</p>}
      <form onSubmit={create} className="grid gap-2 rounded-2xl border bg-white p-4 sm:grid-cols-2">
        <input className={box} name="name" placeholder="Full name" minLength={2} required />
        <input className={box} name="email" type="email" placeholder="Email" required />
        <input className={box} name="phone" placeholder="Phone" minLength={8} required />
        <input className={box} name="password" type="password" autoComplete="new-password" placeholder="Temporary password" minLength={8} required />
        <button className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white">Create Operator</button>
      </form>
      {operators.map((o) => {
        const jobs = requests.filter((r) => r.assignedOperator === o._id);
        return (
          <div key={o._id} className="space-y-2 rounded-2xl border bg-white p-4 text-sm">
            <p className="font-semibold">{o.name} ({o.isActive !== false ? "Active" : "Inactive"})</p>
            <details>
              <summary className="cursor-pointer font-semibold text-primary">View details</summary>
              <p>{o.email}, {o.phone}</p>
              <p>Assigned {jobs.length}, completed {jobs.filter((j) => j.status === "COMPLETED").length}</p>
              {jobs.map((j) => <p key={j._id}>{j.requestNumber}: {j.status}</p>)}
            </details>
            <div className="flex gap-4 font-semibold">
              <button type="button" onClick={() => {
                const name = window.prompt("Full name", o.name);
                const phone = name && window.prompt("Phone", o.phone);
                if (name && phone) send(`/operators/${o._id}`, "PATCH", { name, phone });
              }}>Edit</button>
              <button type="button" onClick={() => send(`/operators/${o._id}/status`, "PATCH", { isActive: o.isActive === false })}>{o.isActive === false ? "Activate" : "Deactivate"}</button>
              <button type="button" className="text-red-700" onClick={() => window.confirm(`Delete ${o.name}?`) && send(`/operators/${o._id}`, "DELETE")}>Delete</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
