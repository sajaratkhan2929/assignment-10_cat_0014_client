"use client";

import { useEffect, useState } from "react";
import PublicShell from "@/components/PublicShell";
import { API_URL } from "@/services/api";

export default function CategoriesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetch(`${API_URL}/public/home`)
      .then((r) => r.json())
      .then(({ data }) => { setItems(data.categories); setMessage(data.categories.length ? "" : "No categories yet."); })
      .catch(() => setMessage("Could not load categories. Please try again."));
  }, []);

  return (
    <PublicShell title="Waste categories">
      <p>{message}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <section key={c._id} className="rounded-2xl border bg-white p-5">
            <h2 className="font-semibold">{c.name}</h2>
            <p className="mt-1 text-sm">{c.description}</p>
            <p className="mt-2 font-semibold text-primary">৳{c.pricePerKg} per kg</p>
          </section>
        ))}
      </div>
    </PublicShell>
  );
}
