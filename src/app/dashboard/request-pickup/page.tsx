"use client";

import ImageUpload from "@/components/ImageUpload";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL, fetchWithAuth } from "@/services/api";

type Category = { _id: string; name: string; description: string; pricePerKg: number; isActive: boolean };
type Area = { _id: string; name: string; city: string; isActive: boolean };
type Item = { estimatedWeight: string; description: string; imageUrl?: string };

const box = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
const card = "min-w-0 space-y-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6";
const button = "w-full rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto";

export default function RequestPickupPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [items, setItems] = useState<Record<string, Item>>({});
  const [form, setForm] = useState({ pickupAddress: "", serviceArea: "", preferredDate: "", timeSlot: "", instructions: "" });
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requestNumber, setRequestNumber] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/public/home`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load pickup options");
        return result;
      })
      .then((response) => {
        setCategories(response.data.categories.filter((x: Category) => x.isActive));
        setAreas(response.data.areas.filter((x: Area) => x.isActive));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load pickup options"));
  }, []);

  const selected = categories.filter((c) => items[c._id]);
  const total = selected.reduce((sum, c) => sum + Number(items[c._id].estimatedWeight || 0) * c.pricePerKg, 0);
  const today = new Date().toLocaleDateString("en-CA");

  const toggle = (id: string) =>
    setItems((old) => {
      const next = { ...old };
      if (next[id]) delete next[id];
      else next[id] = { estimatedWeight: "", description: "" };
      return next;
    });
  const setItem = (id: string, data: Partial<Item>) => setItems((old) => ({ ...old, [id]: { ...old[id], ...data } }));
  const set = (name: string, value: string) => setForm((old) => ({ ...old, [name]: value }));

  const goToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (selected.length === 0) return setError("Select at least one waste category.");
    setError("");
    setReview(true);
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await fetchWithAuth("/requests", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          items: selected.map((c) => ({
            category: c._id,
            estimatedWeight: Number(items[c._id].estimatedWeight),
            description: items[c._id].description || undefined,
            imageUrl: items[c._id].imageUrl,
          })),
        }),
      });
      setRequestNumber(result.data.requestNumber);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit the request");
    } finally {
      setBusy(false);
    }
  };

  if (requestNumber) {
    return (
      <main className="mx-auto min-w-0 max-w-3xl space-y-4 p-3 sm:p-6">
        <div className={card}>
          <h1 className="text-2xl font-bold">Request submitted</h1>
          <p>Your request number is <strong className="break-all">{requestNumber}</strong>.</p>
          <Link href="/dashboard" className="font-semibold text-emerald-600">Back to dashboard</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-w-0 max-w-3xl space-y-4 p-3 sm:p-6">
      <Link href="/dashboard" className="text-sm text-emerald-600">&larr; Dashboard</Link>
      <h1 className="text-2xl font-bold">Request Waste Pickup</h1>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {review ? (
        <div className={card}>
          <h2 className="font-semibold">Review your request</h2>
          {selected.map((c) => (
            <p key={c._id} className="text-sm">
              {c.name}: {items[c._id].estimatedWeight} kg × ৳{c.pricePerKg}
            </p>
          ))}
          <p className="break-words text-sm">{form.pickupAddress}, {areas.find((a) => a._id === form.serviceArea)?.name}</p>
          <p className="text-sm">{form.preferredDate}, {form.timeSlot}</p>
          <p className="break-words font-bold">Estimated fee: ৳{total.toFixed(2)}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" onClick={() => setReview(false)} className="text-sm">Edit</button>
            <button type="button" onClick={submit} disabled={busy} className={button}>
              {busy ? "Submitting..." : "Submit request"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={goToReview} className="space-y-4">
          <div className={card}>
            <h2 className="font-semibold">1. Waste categories and weight</h2>
            {categories.map((c) => (
              <div key={c._id} className="space-y-2">
                <label className="flex min-w-0 items-start gap-2 break-words text-sm">
                  <input type="checkbox" checked={Boolean(items[c._id])} onChange={() => toggle(c._id)} />
                  {c.name} (৳{c.pricePerKg}/kg): {c.description}
                </label>
                {items[c._id] && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input className={box} type="number" min="0.1" step="0.1" required placeholder="Estimated kg"
                      value={items[c._id].estimatedWeight} onChange={(e) => setItem(c._id, { estimatedWeight: e.target.value })} />
                    <input className={box} placeholder="Description (optional)"
                      value={items[c._id].description} onChange={(e) => setItem(c._id, { description: e.target.value })} />
                    <ImageUpload label="Waste photo (optional)" value={items[c._id].imageUrl} onChange={(imageUrl) => setItem(c._id, { imageUrl })} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className={card}>
            <h2 className="font-semibold">2. Pickup information</h2>
            <input className={box} required minLength={5} placeholder="Pickup address"
              value={form.pickupAddress} onChange={(e) => set("pickupAddress", e.target.value)} />
            <select className={box} required value={form.serviceArea} onChange={(e) => set("serviceArea", e.target.value)}>
              <option value="">Select area</option>
              {areas.map((a) => <option key={a._id} value={a._id}>{a.name}, {a.city}</option>)}
            </select>
            <input className={box} type="date" required min={today}
              value={form.preferredDate} onChange={(e) => set("preferredDate", e.target.value)} />
            <select className={box} required value={form.timeSlot} onChange={(e) => set("timeSlot", e.target.value)}>
              <option value="">Select time slot</option>
              <option>9 AM - 12 PM</option>
              <option>12 PM - 3 PM</option>
              <option>3 PM - 6 PM</option>
            </select>
            <textarea className={box} placeholder="Additional instructions (optional)"
              value={form.instructions} onChange={(e) => set("instructions", e.target.value)} />
          </div>

          <p className="font-bold">Estimated fee: ৳{total.toFixed(2)}</p>
          <button type="submit" className={button}>Review request</button>
        </form>
      )}
    </main>
  );
}
