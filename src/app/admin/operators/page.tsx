"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchWithAuth } from "@/services/api";

const PAGE_SIZE = 6;

export default function OperatorsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const load = () => Promise.all([fetchWithAuth("/requests"), fetchWithAuth("/operators")])
    .then(([r, o]) => { setRequests(r.data); setOperators(o.data); })
    .catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  const filteredOperators = useMemo(() => {
    const term = search.trim().toLowerCase();
    return operators.filter((operator) => {
      const matchesSearch = !term || [operator.name, operator.email, operator.phone]
        .some((value) => String(value ?? "").toLowerCase().includes(term));
      const active = operator.isActive !== false;
      const matchesStatus = status === "all" || (status === "active" ? active : !active);
      return matchesSearch && matchesStatus;
    });
  }, [operators, search, status]);

  const pageCount = Math.max(1, Math.ceil(filteredOperators.length / PAGE_SIZE));
  const visibleOperators = filteredOperators.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { setPage(1); }, [search, status]);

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
        <div className="relative">
          <input className={`${box} w-full pr-12`} name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Temporary password" minLength={8} required />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-900"
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A11.5 11.5 0 0112 5c5.5 0 9 7 9 7a16 16 0 01-3 3.8M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7a10.8 10.8 0 004.1-.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        <button className="w-full rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white sm:w-auto">Create Operator</button>
      </form>

      <section className="space-y-3 rounded-2xl border bg-slate-50 p-3 sm:p-4" aria-label="Operator list controls">
        <div className="grid gap-2 sm:grid-cols-[1fr_180px]">
          <input className={`${box} w-full`} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email or phone..." aria-label="Search operators" />
          <select className={`${box} w-full`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter operators by status">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <p className="text-xs text-slate-500" aria-live="polite">Showing {visibleOperators.length} of {filteredOperators.length} operators</p>
      </section>

      {visibleOperators.length === 0 ? (
        <div className="rounded-2xl border bg-white p-6 text-center text-sm text-slate-500">No matching operators found.</div>
      ) : visibleOperators.map((o) => {
        const jobs = requests.filter((r) => r.assignedOperator === o._id);
        return (
          <div key={o._id} className="space-y-2 rounded-2xl border bg-white p-4 text-sm">
            <p className="font-semibold">{o.name} ({o.isActive !== false ? "Active" : "Inactive"})</p>
            <details>
              <summary className="cursor-pointer font-semibold text-primary">View details</summary>
              <p className="break-words">{o.email}, {o.phone}</p>
              <p>Assigned {jobs.length}, completed {jobs.filter((j) => j.status === "COMPLETED").length}</p>
              {jobs.map((j) => <p key={j._id} className="break-words"><span className="break-all">{j.requestNumber}</span>: {j.status}</p>)}
            </details>
            <div className="flex flex-wrap gap-x-4 gap-y-2 font-semibold">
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

      {filteredOperators.length > PAGE_SIZE && (
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3" aria-label="Operator pagination">
          <button type="button" className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
          <span className="text-sm text-slate-600" aria-live="polite">Page {page} of {pageCount}</span>
          <button type="button" className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button>
        </nav>
      )}
    </div>
  );
}
