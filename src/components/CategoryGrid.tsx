"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL } from "@/services/api";

// Active categories from the database, shared by the public pages
export default function CategoryGrid() {
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/public/home`)
      .then((r) => r.json())
      .then(({ data }) => setItems(data.categories))
      .catch(() => setError(true));
  }, []);

  if (error) return <p>Could not load categories. Please try again.</p>;
  if (!items) return <div className="h-48 animate-pulse rounded-2xl bg-sage/40" aria-label="Loading categories" />;
  if (!items.length) return <p>No categories yet.</p>;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <article key={c._id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
          <img src={c.imageUrl} alt={c.name} className="h-40 w-full bg-sage object-cover" />
          <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 text-sm">
            <h3 className="break-words text-base font-semibold [overflow-wrap:anywhere]">{c.name}</h3>
            <p className="font-semibold text-primary">৳{c.pricePerKg} per kg</p>
            <details>
              <summary className="cursor-pointer font-medium">Learn more</summary>
              <p className="mt-1 break-words [overflow-wrap:anywhere]">{c.description}</p>
              {c.examples?.length > 0 && <p className="mt-1 break-words [overflow-wrap:anywhere]">Accepted: {c.examples.join(", ")}</p>}
            </details>
            <Link href="/dashboard/request-pickup" className="mt-auto font-semibold text-primary underline">Request pickup</Link>
          </div>
        </article>
      ))}
    </div>
  );
}
