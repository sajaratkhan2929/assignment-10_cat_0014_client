"use client";

import Link from "next/link";
import { authClient } from "@/services/auth-client";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/services", label: "Our services" },
  { href: "/waste-categories", label: "Waste categories" },
];

export default function SiteFooter() {
  const { data: session, isPending } = authClient.useSession();
  const role = String((session?.user as { role?: string } | undefined)?.role ?? "").toUpperCase();
  const pickupHref = isPending
    ? "/login"
    : !session
      ? "/register"
      : role === "ADMIN"
        ? "/admin/dashboard"
        : role === "OPERATOR"
          ? "/operator/dashboard"
          : "/dashboard/request-pickup";

  return (
    <footer className="bg-[#243B2C] px-6 pb-6 pt-12 text-[#F7F4E9]">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE8D6] text-2xl text-[#243B2C]">♻</span>
            GreenLoop
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/75">
            Smarter doorstep waste collection, responsible sorting, and a cleaner community—one pickup at a time.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5C98F]">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            {quickLinks.map((link) => <li key={link.href}><Link className="transition hover:text-white" href={link.href}>{link.label}</Link></li>)}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5C98F]">Waste categories</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li><Link className="hover:text-white" href="/waste-categories">Plastic</Link></li>
            <li><Link className="hover:text-white" href="/waste-categories">Paper</Link></li>
            <li><Link className="hover:text-white" href="/waste-categories">Glass</Link></li>
            <li><Link className="hover:text-white" href="/waste-categories">Metal</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5C98F]">Contact us</h2>
          <div className="mt-4 space-y-3 text-sm text-white/80">
            <p>Service area: Dhaka, Bangladesh</p>
            <p>
              Email:{" "}
              <a className="underline-offset-4 hover:text-white hover:underline" href="mailto:hello@greenloop.example">
                hello@greenloop.example
              </a>
            </p>
            <p>
              Phone:{" "}
              <a className="underline-offset-4 hover:text-white hover:underline" href="tel:+8801700000000">
                +880 1700-000000
              </a>
            </p>
            <p className="max-w-xs leading-6">
              Ready to arrange a collection? Create an account and submit a pickup request through GreenLoop.
            </p>
            <Link
              href={pickupHref}
              className="inline-flex rounded-full bg-[#DCE8D6] px-4 py-2 font-semibold text-[#243B2C] transition hover:bg-white"
            >
              Start a pickup request
            </Link>
          </div>

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-[#E5C98F]">Follow GreenLoop</h3>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-white/80">
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
              Facebook
            </a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-3 border-t border-white/15 pt-5 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} GreenLoop. All rights reserved.</p>
        <div className="flex gap-5">
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
