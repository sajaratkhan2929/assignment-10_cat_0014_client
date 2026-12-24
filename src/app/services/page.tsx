"use client";

import Link from "next/link";
import { authClient } from "@/services/auth-client";
import CategoryGrid from "@/components/CategoryGrid";
import PublicShell from "@/components/PublicShell";

const services = [
  {
    icon: "♻️",
    number: "01",
    title: "Doorstep pickup",
    description: "Choose your waste types, service area, date and preferred time. Our operator collects directly from your address.",
    detail: "Convenient collection at your doorstep",
  },
  {
    icon: "⚖️",
    number: "02",
    title: "Fair, transparent pricing",
    description: "See an estimated fee before booking. Your final charge is calculated using the actual weight collected.",
    detail: "Pay based on the collected weight",
  },
  {
    icon: "🔒",
    number: "03",
    title: "Secure online payment",
    description: "Once collection is complete and the final fee is confirmed, pay securely through our SSLCommerz payment gateway.",
    detail: "Verified payment confirmation",
  },
  {
    icon: "🌱",
    number: "04",
    title: "Recycling records",
    description: "Follow the processing outcome and see how much of your collected waste was recyclable.",
    detail: "Know the impact of your recycling",
  },
];

export default function Page() {
  const { data: session } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const startHref = !session
    ? "/register"
    : role === "ADMIN"
      ? "/admin/dashboard"
      : role === "OPERATOR"
        ? "/operator/dashboard"
        : "/dashboard/request-pickup";

  return (
    <PublicShell title="Services">
      <div className="space-y-10">
        <section className="grid gap-5 sm:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.number}
              className="group relative overflow-hidden rounded-3xl border border-[#E3EBDD] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF1E5] text-3xl" aria-hidden="true">
                  {service.icon}
                </span>
                <span className="text-sm font-bold tracking-widest text-[#A3B49B]">{service.number}</span>
              </div>
              <h2 className="mt-6 text-xl font-bold text-[#243B2C]">{service.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{service.description}</p>
              <p className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#52734F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#78A66A]" />
                {service.detail}
              </p>
              <div className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-[#F1F5ED] transition group-hover:scale-125" />
            </article>
          ))}
        </section>

        <section className="rounded-3xl bg-[#EAF1E5] px-6 py-8 sm:px-9">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#52734F]">Simple and responsible</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#243B2C]">A cleaner routine starts with one pickup.</h2>
            <p className="mt-3 text-sm leading-7 text-[#596B5A]">
              Separate your waste, book a collection and let GreenLoop help you send it toward responsible processing.
            </p>
            <Link href={startHref} className="mt-6 inline-flex rounded-full bg-[#36583E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#294532]">
              Get started <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
        </section>

        <section>
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-widest text-[#52734F]">Accepted materials</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#243B2C]">What you can send us</h2>
            <p className="mt-2 text-sm text-slate-600">Explore the waste categories currently supported by GreenLoop.</p>
          </div>
          <CategoryGrid />
        </section>
      </div>
    </PublicShell>
  );
}
