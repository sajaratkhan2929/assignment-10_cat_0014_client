"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL } from "@/services/api";
import CategoryGrid from "@/components/CategoryGrid";
import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";
import { authClient } from "@/services/auth-client";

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
const wrap = "mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16";
const pill = "rounded-full px-6 py-3 font-semibold";

export default function Home() {
  const [areas, setAreas] = useState<Area[]>([]);
  const { data: session } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const pickup = !session
    ? "/register"
    : role === "ADMIN"
      ? "/admin/dashboard"
      : role === "OPERATOR"
        ? "/operator/dashboard"
        : "/dashboard/request-pickup";

  useEffect(() => {
    fetch(`${API_URL}/public/home`)
      .then((res) => res.json())
      .then(({ data }) => {
        setAreas(data.areas);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="scroll-smooth bg-stone-50 text-slate-900">
      <PublicNav />

      <section className="relative isolate min-h-[560px] overflow-hidden bg-teal-950 text-white sm:min-h-[640px]">
        <img
          src="https://www.evangariwala.com/blog_vangari_economy.png"
          alt="Doorstep waste collection worker pushing a green recycling cart on a city street"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-teal-950/90 via-teal-950/65 to-teal-950/25" />
        <div className="mx-auto flex min-h-[560px] max-w-6xl items-center px-4 py-16 sm:min-h-[640px] sm:px-6 sm:py-24">
          <div className="relative z-10 max-w-2xl">
            <p className="font-semibold text-amber-300">Waste collection in Dhaka</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-6xl">
              <span className="block">Small pickups.</span>
              <span className="block text-amber-300">A cleaner Dhaka.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-teal-50 sm:text-lg">
              Book a doorstep pickup, track your collection, and give your waste a second life.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href={pickup} className={`${pill} w-full text-center sm:w-auto bg-amber-400 text-slate-900`}>Request Waste Pickup</Link>
              <Link href="/services" className={`${pill} w-full text-center sm:w-auto border border-white`}>Explore Services</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className={wrap}>
        <h2 className="text-2xl font-bold sm:text-3xl">What we collect</h2>
        <div className="mt-8"><CategoryGrid /></div>
      </section>

      <section id="services" className="bg-sage/40">
        <div className={`${wrap} grid gap-5 md:grid-cols-2`}>
          {[["Home collection", "Doorstep pickup for household recyclables and more."],
            ["Business collection", "Scheduled pickups for shops and offices."]].map(([title, text]) => (
            <div key={title} className="rounded-2xl bg-white p-5 shadow-sm sm:p-8">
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
            <div key={title} className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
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

      <section className="bg-sand px-4 py-12 text-center text-earth sm:px-6 sm:py-14">
        <h2 className="text-3xl font-bold">Ready for your first pickup?</h2>
        <Link href={pickup} className={`${pill} mt-6 inline-block bg-primary text-white`}>Book a pickup</Link>
      </section>

      <SiteFooter />
    </div>
  );
}
