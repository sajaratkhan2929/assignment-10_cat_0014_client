"use client";

import ImageUpload from "@/components/ImageUpload";
import { useEffect, useMemo, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Field = { key: string; label: string; type?: string };

const PAGE_SIZE = 6;

// Create, view, search, filter, paginate, edit, deactivate and delete Admin records.
export default function Manage({ title, url, fields }: { title: string; url: string; fields: Field[] }) {
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const load = () => fetchWithAuth(url).then(({ data }) => setRows(data)).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, [url]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !term || fields.some(({ key }) => {
        const value = row[key];
        return (Array.isArray(value) ? value.join(" ") : String(value ?? "")).toLowerCase().includes(term);
      });
      const active = row.isActive !== false;
      const matchesStatus = status === "all" || (status === "active" ? active : !active);
      return matchesSearch && matchesStatus;
    });
  }, [rows, fields, search, status]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const visibleRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, status, url]);

  const send = async (path: string, method: string, body?: object) => {
    try {
      const result = await fetchWithAuth(path, { method, body: body && JSON.stringify(body) });
      setMessage(result.message);
      await load();
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
      return false;
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const body = Object.fromEntries(fields.map(({ key, type }) => {
      const value = String(data.get(key) ?? "");
      if (type === "number") return [key, Number(value)];
      if (type === "list") return [key, value.split(",").map((v) => v.trim()).filter(Boolean)];
      return [key, value];
    }));
    if (fields.some((f) => f.type === "image" && !body[f.key])) return setMessage("Upload an image and wait for it to finish.");
    if (await send(editing ? `${url}/${editing._id}` : url, editing ? "PATCH" : "POST", body)) {
      setEditing(null);
      form.reset();
    }
  };
  const box = "min-w-0 w-full rounded-xl border bg-white px-3 py-2 text-sm";

  return (
    <div className="mx-auto min-w-0 max-w-4xl space-y-4">
      <h1 className="break-words text-2xl font-bold">{title}</h1>
      {message && <p className="break-words rounded-xl bg-white p-3 text-sm">{message}</p>}
      <form key={editing?._id ?? "new"} onSubmit={submit} className="grid min-w-0 gap-2 rounded-2xl border bg-white p-3 sm:grid-cols-2 sm:p-4">
        {fields.map((f) => f.type === "image" ? (
          <ImageUpload key={f.key} name={f.key} label={f.label} value={editing?.[f.key]} />
        ) : (
          <input key={f.key} className={box} name={f.key} aria-label={f.label} placeholder={f.label} required step="any" min={0}
            type={f.type === "list" ? "text" : f.type ?? "text"} defaultValue={String(editing?.[f.key] ?? "")} />
        ))}
        <button className="w-full rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white sm:w-auto">{editing ? "Save changes" : "Add"}</button>
        {editing && <button type="button" className={box} onClick={() => setEditing(null)}>Cancel</button>}
      </form>

      <section className="space-y-3 rounded-2xl border bg-slate-50 p-3 sm:p-4" aria-label={`${title} list controls`}>
        <div className="grid gap-2 sm:grid-cols-[1fr_180px]">
          <input className={box} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} aria-label={`Search ${title.toLowerCase()}`} />
          <select className={box} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <p className="text-xs text-slate-500" aria-live="polite">Showing {visibleRows.length} of {filteredRows.length} records</p>
      </section>

      {visibleRows.length === 0 ? (
        <div className="rounded-2xl border bg-white p-6 text-center text-sm text-slate-500">No matching records found.</div>
      ) : visibleRows.map((row) => (
        <div key={row._id} className="min-w-0 rounded-2xl border bg-white p-3 text-sm sm:p-4">
          <p className="break-words font-semibold">{row.name} ({row.isActive !== false ? "Active" : "Inactive"})</p>
          <p className="mt-1 break-words text-slate-500 [overflow-wrap:anywhere]">{fields.slice(1).map((f) => `${f.label}: ${Array.isArray(row[f.key]) ? row[f.key].join(", ") : row[f.key] ?? ""}`).join(" | ")}</p>
          <div className="mt-3 flex flex-col gap-2 font-semibold sm:flex-row sm:flex-wrap sm:gap-4">
            <button type="button" className="w-full rounded-lg border px-3 py-2 sm:w-auto sm:border-0 sm:px-0 sm:py-0" onClick={() => setEditing(row)}>Edit</button>
            <button type="button" className="w-full rounded-lg border px-3 py-2 sm:w-auto sm:border-0 sm:px-0 sm:py-0" onClick={() => send(`${url}/${row._id}`, "PATCH", { isActive: row.isActive === false })}>{row.isActive === false ? "Activate" : "Deactivate"}</button>
            <button type="button" className="w-full rounded-lg border border-red-200 px-3 py-2 text-red-700 sm:w-auto sm:border-0 sm:px-0 sm:py-0" onClick={() => window.confirm(`Delete ${row.name}?`) && send(`${url}/${row._id}`, "DELETE")}>Delete</button>
          </div>
        </div>
      ))}

      {filteredRows.length > PAGE_SIZE && (
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3" aria-label={`${title} pagination`}>
          <button type="button" className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
          <span className="text-sm text-slate-600" aria-live="polite">Page {page} of {pageCount}</span>
          <button type="button" className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button>
        </nav>
      )}
    </div>
  );
}
