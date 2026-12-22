"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL } from "@/services/api";

type Category = { _id: string; name: string; description: string; pricePerKg: number };
type Area = { _id: string; name: string; city: string };

const steps = [
  ["Requested", "You choose your waste, weight, address and time."],
  ["Approved", "An admin checks it and assigns an operator."],
  ["Scheduled", "The operator confirms your pickup slot."],
  ["Collected", "Your waste is weighed and the final fee is set."],
  ["Paid", "You pay securely through SSLCommerz."],
  ["Completed", "The recycling outcome is recorded."],
];

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [selected, setSelected] = useState("");
  const [weight, setWeight] = useState(5);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/public/home`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(({ data }) => {
        setCategories(data.categories);
        setAreas(data.areas);
        setSelected(data.categories[0]?._id ?? "");
      })
      .catch(() => setError("Prices are unavailable right now. Please try again later."));
  }, []);

  const category = categories.find((c) => c._id === selected);

  return (
    <div className="bg-stone-50 text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="text-xl font-bold text-teal-800">♻️ GreenLoop</span>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/login">Sign in</Link>
          <Link href="/register" className="rounded-full bg-teal-800 px-4 py-2 text-white">Get started</Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center">
          <div className="space-y-5">
            <p className="text-sm font-semibold text-teal-700">Waste collection in Dhaka</p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
              Your waste, tracked from doorstep to recycling
            </h1>
            <p className="text-lg text-slate-600">
              Book a pickup, follow each step and pay only for what is actually weighed.
            </p>
            <Link href="/register" className="inline-block rounded-full bg-amber-400 px-6 py-3 font-semibold">
              Book a pickup
            </Link>
          </div>

          <div className="space-y-4 rounded-3xl bg-teal-900 p-6 text-white shadow-xl">
            <h2 className="text-xl font-bold">Estimate your fee</h2>
            {error && <p className="text-amber-300">{error}</p>}
            <label className="block text-sm">
              Waste category
              <select value={selected} onChange={(e) => setSelected(e.target.value)} className="mt-1 w-full rounded-lg p-2 text-slate-900">
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} (৳{c.pricePerKg}/kg)</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Estimated weight: {weight} kg
              <input type="range" min={1} max={100} value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="mt-2 w-full accent-amber-400" />
            </label>
            <p className="text-3xl font-bold text-amber-300">৳{category ? (category.pricePerKg * weight).toFixed(2) : "0.00"}</p>
            <p className="text-sm text-teal-100">{category?.description}</p>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-2xl font-bold">The journey of a request</h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map(([title, text], i) => (
                <li key={title} className="border-l-4 border-teal-700 pl-4">
                  <h3 className="font-semibold">{i + 1}. {title}</h3>
                  <p className="text-sm text-slate-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {areas.length > 0 && (
          <section className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="text-2xl font-bold">Where we collect</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {areas.map((a) => (
                <li key={a._id} className="rounded-full border border-teal-700 px-4 py-2 text-sm">{a.name}, {a.city}</li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="bg-slate-900 px-6 py-8 text-center text-sm text-slate-300">
        © {new Date().getFullYear()} GreenLoop · <Link href="/login">Sign in</Link> · <Link href="/register">Register</Link>
      </footer>
    </div>
  );
}
