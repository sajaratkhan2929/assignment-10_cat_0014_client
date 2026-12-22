"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL } from "@/services/api";
import { authClient } from "@/services/auth-client";

type Category = { _id: string; name: string; description: string; pricePerKg: number };
type Area = { _id: string; name: string; city: string };

const reasons = [
  ["⚖️", "Fair weighing", "You pay for the weight actually collected, at the price saved with your request."],
  ["📍", "Clear tracking", "See every step from request to recycling."],
  ["🔒", "Verified payment", "Payments are checked with the gateway before they count."],
];
const steps = ["Submit a request", "Admin approves it", "Operator collects", "You pay the fee", "Waste is recycled"];
const tips = [
  ["Rinse first", "A quick rinse stops food from spoiling a whole batch of recyclables."],
  ["Keep paper dry", "Wet or oily paper is much harder to recycle."],
  ["Separate e-waste", "Batteries and devices should never go in with household waste."],
];
const tints = ["bg-teal-100", "bg-amber-100", "bg-sky-100", "bg-rose-100"];
const wrap = "mx-auto max-w-6xl px-6 py-16";
const pill = "rounded-full px-6 py-3 font-semibold";

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const { data: session } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const dashboard = role === "ADMIN" ? "/admin/dashboard" : role === "OPERATOR" ? "/operator/dashboard" : "/dashboard";
  const pickup = session ? dashboard : "/register";

  useEffect(() => {
    fetch(`${API_URL}/public/home`)
      .then((res) => res.json())
      .then(({ data }) => {
        setCategories(data.categories);
        setAreas(data.areas);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="scroll-smooth bg-stone-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="text-xl font-bold text-teal-800">♻️ GreenLoop</Link>
          <nav className="flex flex-wrap gap-5 text-sm">
            <Link href="/">Home</Link>
            <Link href="/about">About Us</Link>
            <Link href="/services">Services</Link>
            <Link href="/categories">Categories</Link>
          </nav>
          <div className="flex items-center gap-4 text-sm font-medium">
            {session ? (
              <Link href={dashboard} className="rounded-full bg-teal-800 px-4 py-2 text-white">Dashboard</Link>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/register" className="rounded-full bg-teal-800 px-4 py-2 text-white">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Put your own photo at public/hero.jpg */}
      <section className="bg-teal-950 bg-cover bg-center text-white"
        style={{ backgroundImage: "linear-gradient(90deg, rgba(4,47,46,.92), rgba(4,47,46,.35)), url('/hero.jpg')" }}>
        <div className="mx-auto max-w-6xl px-6 py-28">
          <p className="font-semibold text-amber-300">Waste collection in Dhaka</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Small pickups. A cleaner city.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-teal-50">
            Book a collection, follow it to your door and see what happens to your waste.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={pickup} className={`${pill} bg-amber-400 text-slate-900`}>Request Waste Pickup</Link>
            <a href="#services" className={`${pill} border border-white`}>Explore Services</a>
          </div>
        </div>
      </section>

      <section id="categories" className={wrap}>
        <h2 className="text-3xl font-bold">What we collect</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <article key={c._id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className={`${tints[i % tints.length]} py-8 text-center text-4xl font-bold text-teal-900`}>{c.name[0]}</div>
              <div className="flex-1 p-4">
                <h3 className="font-semibold">{c.name}</h3>
                <p className="text-sm text-teal-700">৳{c.pricePerKg}/kg</p>
                <details className="mt-2 text-sm text-slate-600">
                  <summary className="cursor-pointer font-medium">Learn more</summary>
                  {c.description}
                </details>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="services" className="bg-sage/40">
        <div className={`${wrap} grid gap-5 md:grid-cols-2`}>
          {[["Home collection", "Doorstep pickup for household recyclables and more."],
            ["Business collection", "Scheduled pickups for shops and offices."]].map(([title, text]) => (
            <div key={title} className="rounded-2xl bg-white p-8 shadow-sm">
              <h3 className="text-2xl font-bold">{title}</h3>
              <p className="mt-2 text-slate-600">{text}</p>
              <Link href={pickup} className="mt-4 inline-block font-semibold text-teal-700">Request pickup →</Link>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className={wrap}>
        <h2 className="text-3xl font-bold">Why choose us?</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {reasons.map(([icon, title, text]) => (
            <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-3xl">{icon}</p>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className={wrap}>
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-5">
            {steps.map((step, i) => (
              <li key={step} className="border-t-4 border-teal-700 pt-3 text-sm font-medium">{i + 1}. {step}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className={wrap}>
        <h2 className="text-3xl font-bold">Recycle smarter</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {tips.map(([title, text]) => (
            <div key={title} className="border-l-4 border-amber-400 pl-4">
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {areas.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-16">
          <h2 className="text-3xl font-bold">Where we collect</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {areas.map((a) => (
              <li key={a._id} className="rounded-full border border-teal-700 px-4 py-2 text-sm">{a.name}, {a.city}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-sand px-6 py-14 text-center text-earth">
        <h2 className="text-3xl font-bold">Ready for your first pickup?</h2>
        <Link href={pickup} className={`${pill} mt-6 inline-block bg-primary text-white`}>Book a pickup</Link>
      </section>

      <footer className="bg-primary px-6 py-10 text-sm text-ivory">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-white">♻️ GreenLoop</p>
            <p>Waste collection and recycling made easier.</p>
          </div>
          <div className="flex flex-col gap-1">
            <Link href="/about">About Us</Link>
            <Link href="/services">Services</Link>
            <Link href="/categories">Waste categories</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms</Link>
          </div>
          <div>
            <p>hello@greenloop.example</p>
            <p>+880 1700-000000</p>
            <p><a href="https://facebook.com">Facebook</a> | <a href="https://linkedin.com">LinkedIn</a></p>
          </div>
        </div>
        <p className="mt-8 text-center">© {new Date().getFullYear()} GreenLoop</p>
      </footer>
    </div>
  );
}
