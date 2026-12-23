"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Category = { _id: string; name: string; isActive?: boolean };
type Center = { _id: string; name: string; city: string; address: string; acceptedCategories: (string | Category)[]; isActive: boolean };

const input = "w-full rounded-xl border bg-white px-3 py-2 text-sm";

export default function RecyclingCentersPage() {
  const [centers, setCenters] = useState<Center[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [accepted, setAccepted] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [centerResult, categoryResult] = await Promise.all([
        fetchWithAuth("/admin/recycling-centers"),
        fetchWithAuth("/admin/waste-categories"),
      ]);
      setCenters(centerResult.data);
      setCategories(categoryResult.data.filter((c: Category) => c.isActive !== false));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load recycling centers");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleCategory = (id: string) => {
    setAccepted((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await fetchWithAuth("/admin/recycling-centers", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), city: city.trim(), address: address.trim(), acceptedCategories: accepted }),
      });
      setMessage(result.message || "Recycling center added");
      setName(""); setCity(""); setAddress(""); setAccepted([]);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add recycling center");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (center: Center) => {
    setMessage("");
    try {
      const result = await fetchWithAuth(`/admin/recycling-centers/${center._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !center.isActive }),
      });
      setMessage(result.message || "Recycling center updated");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update recycling center");
    }
  };

  const categoryNames = (center: Center) => center.acceptedCategories.length
    ? center.acceptedCategories.map((item) => typeof item === "string" ? categories.find((c) => c._id === item)?.name ?? "Waste category" : item.name).join(", ")
    : "All waste categories";

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Recycling centers</h1>
        <p className="mt-1 text-sm text-slate-600">Add collection destinations and choose which waste categories each center accepts.</p>
      </div>
      {message && <p role="status" className="rounded-xl border bg-white p-3 text-sm">{message}</p>}
      <form onSubmit={submit} className="space-y-3 rounded-2xl border bg-white p-4">
        <h2 className="font-semibold">Add a recycling center</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm"><span>Center name</span><input className={input} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} placeholder="e.g. Green Recycling Hub" /></label>
          <label className="space-y-1 text-sm"><span>City</span><input className={input} value={city} onChange={(e) => setCity(e.target.value)} required placeholder="e.g. Dhaka" /></label>
          <label className="space-y-1 text-sm sm:col-span-2"><span>Full address</span><input className={input} value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="Street, area, city" /></label>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Accepted waste categories</p>
          {categories.length === 0 ? <p className="text-sm text-slate-500">No active waste categories found. Add categories first.</p> : (
            <div className="grid gap-2 sm:grid-cols-2">
              {categories.map((category) => (
                <label key={category._id} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                  <input type="checkbox" checked={accepted.includes(category._id)} onChange={() => toggleCategory(category._id)} />
                  {category.name}
                </label>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-500">If you leave every category unchecked, this center will accept all categories.</p>
        </div>
        <button disabled={busy || categories.length === 0} className="w-full rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto">{busy ? "Saving..." : "Add recycling center"}</button>
      </form>
      <section className="space-y-3">
        <h2 className="font-semibold">Saved centers ({centers.length})</h2>
        {centers.length === 0 ? <p className="rounded-xl border bg-white p-4 text-sm text-slate-500">No recycling centers added yet.</p> : centers.map((center) => (
          <article key={center._id} className="min-w-0 rounded-2xl border bg-white p-3 sm:p-4">
            <div className="flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1">
                <p className="break-words font-semibold">{center.name} <span className={center.isActive ? "text-emerald-700" : "text-slate-500"}>· {center.isActive ? "Active" : "Inactive"}</span></p>
                <p className="break-words text-sm text-slate-600">{center.city} · {center.address}</p>
                <p className="break-words text-xs text-slate-500">Accepts: {categoryNames(center)}</p>
              </div>
              <button type="button" onClick={() => toggleActive(center)} className="w-full shrink-0 rounded-lg border px-3 py-2 text-sm font-medium sm:w-auto">{center.isActive ? "Deactivate" : "Activate"}</button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
