"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

const box = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default function ProfilePage() {
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("Loading profile...");

  useEffect(() => {
    fetchWithAuth("/users/me")
      .then(({ data }) => {
        setForm({ name: data.name, phone: data.phone, address: data.address });
        setEmail(data.email);
        setLoaded(true);
        setMessage("");
      })
      .catch((e) => setMessage(e.message));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const body = { name: form.name, address: form.address, ...(form.phone && { phone: form.phone }) };
      const result = await fetchWithAuth("/users/me", { method: "PATCH", body: JSON.stringify(body) });
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile");
    }
    setSaving(false);
  };

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link href="/dashboard" className="font-semibold text-emerald-600">&larr; Back to dashboard</Link>
      <h1 className="text-2xl font-bold">My Profile</h1>
      {message && <p className="rounded-lg bg-slate-200 p-3 text-sm">{message}</p>}
      {loaded && (
        <form onSubmit={save} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">{email}</p>
          <label className="block text-sm">
            Name
            <input className={box} required minLength={2} maxLength={80} value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block text-sm">
            Phone
            <input className={box} type="tel" minLength={6} maxLength={25} value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className="block text-sm">
            Address
            <textarea className={box} maxLength={250} value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </label>
          <button disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      )}
    </main>
  );
}
