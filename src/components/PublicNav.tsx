"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/services/api";
import { authClient } from "@/services/auth-client";
import NotificationBell from "@/components/NotificationBell";

const links = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/services", "Services"],
  ["/waste-categories", "Categories"],
];

export default function PublicNav() {
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    if (!session?.user) {
      setProfileImage("");
      return;
    }

    let active = true;
    const loadProfileImage = async () => {
      try {
        const { data } = await fetchWithAuth("/users/me");
        if (active) setProfileImage(data.image ?? "");
      } catch {
        if (active) setProfileImage("");
      }
    };

    const handleProfileUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{ image: string | null }>;
      setProfileImage(customEvent.detail.image ?? "");
    };

    loadProfileImage();
    window.addEventListener("greenloop:profile-updated", handleProfileUpdate);
    return () => {
      active = false;
      window.removeEventListener("greenloop:profile-updated", handleProfileUpdate);
    };
  }, [session?.user?.id]);
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;
  const role = String(user?.role ?? "").toUpperCase();
  const dashboard = role === "ADMIN" ? "/admin/dashboard" : role === "OPERATOR" ? "/operator/dashboard" : "/dashboard";
  const profile = role === "ADMIN" ? "/admin/profile" : role === "OPERATOR" ? "/operator/profile" : "/dashboard/profile";
  const notifications = role === "ADMIN" ? "/admin/notifications" : role === "OPERATOR" ? "/operator/notifications" : "/dashboard/notifications";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E7DF] bg-[#FFFEFA]/95 shadow-sm backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tight text-[#243B2C]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E3EBDD] text-2xl">♻</span>
          <span>GreenLoop</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm font-semibold text-[#59645A] md:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="transition hover:text-[#294532]">{label}</Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span className="px-4 py-2.5 text-sm text-[#59645A]" role="status">Loading account...</span>
          ) : user ? (
            <>
              <Link href={dashboard} className="rounded-full bg-[#E8EFE4] px-4 py-2.5 text-sm font-bold text-[#294532] transition hover:bg-[#D9E6D4]">Dashboard</Link>
              <NotificationBell />
              <details className="group relative">
                <summary className="flex max-w-48 cursor-pointer list-none items-center gap-2 rounded-full border border-[#E3E6DF] bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#294532] shadow-sm">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCE8D6] text-xs font-bold">{profileImage ? <img src={profileImage} alt="" className="h-full w-full object-cover" /> : (user.name || "U").slice(0, 1).toUpperCase()}</span>
                  <span className="truncate">{user.name || "My account"}</span>
                  <span className="text-xs text-stone-400">▾</span>
                </summary>
                <div className="absolute right-0 mt-3 w-60 rounded-2xl border border-stone-200 bg-white p-3 shadow-xl">
                  <p className="break-all px-2 pb-3 text-xs text-stone-500">{user.email}</p>
                  <Link href={profile} className="block rounded-xl px-3 py-2 text-sm hover:bg-stone-50">My Profile</Link>
                  <Link href={notifications} className="block rounded-xl px-3 py-2 text-sm hover:bg-stone-50">Notifications</Link>
                  <button type="button" className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Log out</button>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-bold text-[#294532] transition hover:bg-[#E8EFE4]">Log in</Link>
              <Link href="/register" className="rounded-full bg-[#36583E] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#294532]">Get started</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {!isPending && user && <><NotificationBell /><Link href={dashboard} className="rounded-full bg-[#E8EFE4] px-3 py-2 text-xs font-bold text-[#294532]">Dashboard</Link></>}
          <button type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3E6DF] bg-white text-xl text-[#294532]">{menuOpen ? "×" : "☰"}</button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-[#E4E7DF] bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-[#465449] hover:bg-[#F0F4ED]">{label}</Link>)}
            {isPending ? (
              <p className="px-3 py-3 text-sm text-stone-500" role="status">Checking your account...</p>
            ) : user ? (
              <>
                <div className="my-2 border-t border-stone-100" />
                <div className="flex items-center gap-3 px-3 py-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCE8D6] text-sm font-bold text-[#294532]">{profileImage ? <img src={profileImage} alt="" className="h-full w-full object-cover" /> : (user.name || "U").slice(0, 1).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-bold text-[#294532]">{user.name || "My account"}</p><p className="truncate text-xs text-stone-500">{user.email}</p></div></div>
                <Link href={profile} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm hover:bg-[#F0F4ED]">My Profile</Link>
                <Link href={notifications} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm hover:bg-[#F0F4ED]">Notifications</Link>
                <button type="button" className="rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Log out</button>
              </>
            ) : (
              <div className="mt-2 flex gap-2 border-t border-stone-100 pt-3">
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full border border-[#36583E] px-4 py-2.5 text-center text-sm font-bold text-[#36583E]">Log in</Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full bg-[#36583E] px-4 py-2.5 text-center text-sm font-bold text-white">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
