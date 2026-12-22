"use client";

import ImageUpload from "@/components/ImageUpload";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Field = { key: string; label: string; type?: string };

// Create, view, edit, deactivate and delete for simple Admin records
export default function Manage({ title, url, fields }: { title: string; url: string; fields: Field[] }) {
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [message, setMessage] = useState("");

  const load = () => fetchWithAuth(url).then(({ data }) => setRows(data)).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, [url]);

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
  const box = "rounded-xl border bg-white px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      {message && <p className="rounded-xl bg-white p-3 text-sm">{message}</p>}
      <form key={editing?._id ?? "new"} onSubmit={submit} className="grid gap-2 rounded-2xl border bg-white p-4 sm:grid-cols-2">
        {fields.map((f) => f.type === "image" ? (
          <ImageUpload key={f.key} name={f.key} label={f.label} value={editing?.[f.key]} />
        ) : (
          <input key={f.key} className={box} name={f.key} aria-label={f.label} placeholder={f.label} required step="any" min={0}
            type={f.type === "list" ? "text" : f.type ?? "text"} defaultValue={String(editing?.[f.key] ?? "")} />
        ))}
        <button className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white">{editing ? "Save changes" : "Add"}</button>
        {editing && <button type="button" className={box} onClick={() => setEditing(null)}>Cancel</button>}
      </form>
      {rows.map((row) => (
        <div key={row._id} className="rounded-2xl border bg-white p-4 text-sm">
          <p className="font-semibold">{row.name} ({row.isActive ? "Active" : "Inactive"})</p>
          <p className="text-slate-500">{fields.slice(1).map((f) => `${f.label}: ${row[f.key]}`).join(" | ")}</p>
          <div className="mt-2 flex gap-4 font-semibold">
            <button type="button" onClick={() => setEditing(row)}>Edit</button>
            <button type="button" onClick={() => send(`${url}/${row._id}`, "PATCH", { isActive: !row.isActive })}>{row.isActive ? "Deactivate" : "Activate"}</button>
            <button type="button" className="text-red-700" onClick={() => window.confirm(`Delete ${row.name}?`) && send(`${url}/${row._id}`, "DELETE")}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
