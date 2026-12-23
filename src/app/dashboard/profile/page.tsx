"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ImageUpload from "@/components/ImageUpload";
import { fetchWithAuth } from "@/services/api";
import { authClient } from "@/services/auth-client";

const box = "mt-1 w-full rounded-xl border border-[#DCE4D8] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

type ProfileForm = { name: string; phone: string; address: string; image: string | null };

export default function ProfilePage() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  const dashboard = user?.role === "ADMIN" ? "/admin/dashboard" : user?.role === "OPERATOR" ? "/operator/dashboard" : "/dashboard";
  const [form, setForm] = useState<ProfileForm>({ name: "", phone: "", address: "", image: null });
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("Loading profile...");

  useEffect(() => {
    fetchWithAuth("/users/me")
      .then(({ data }) => {
        setForm({
          name: data.name ?? "",
          phone: data.phone ?? "",
          address: data.address ?? "",
          image: data.image ?? null,
        });
        setEmail(data.email ?? "");
        setLoaded(true);
        setMessage("");
      })
      .catch((e) => setMessage(e.message));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const result = await fetchWithAuth("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name,
          address: form.address,
          image: form.image,
          ...(form.phone && { phone: form.phone }),
        }),
      });
      window.dispatchEvent(new CustomEvent("greenloop:profile-updated", { detail: { image: form.image } }));
      setMessage(result.message || "Profile updated successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto min-w-0 max-w-2xl space-y-5">
      <Link href={dashboard} className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900">
        <span aria-hidden="true">←</span> Back to dashboard
      </Link>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Your account</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#243B2C]">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Keep your contact details and profile photo up to date.</p>
      </div>

      {message && (
        <p role="status" className="min-w-0 break-words rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          {message}
        </p>
      )}

      {loaded && (
        <form onSubmit={save} className="min-w-0 space-y-6 rounded-3xl border border-[#E4EADF] bg-white p-4 shadow-sm sm:p-8">
          <section className="flex min-w-0 flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#E8F0E5] bg-[#E8F0E5] text-3xl font-bold text-emerald-800">
              {form.image ? (
                <img src={form.image} alt="Your profile" className="h-full w-full object-cover" />
              ) : (
                (form.name || "U").trim().slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-[#243B2C]">Profile photo</h2>
              <p className="mb-3 mt-1 text-xs leading-5 text-slate-500">Upload a JPG, PNG or WebP image. Maximum file size: 2 MB.</p>
              <ImageUpload
                label="Choose a new photo"
                value={form.image ?? ""}
                onChange={(url) => setForm((current) => ({ ...current, image: url }))}
              />
              {form.image && (
                <button type="button" onClick={() => setForm((current) => ({ ...current, image: null }))}
                  className="mt-2 text-xs font-semibold text-rose-600 hover:text-rose-800">
                  Remove photo
                </button>
              )}
            </div>
          </section>

          <div className="space-y-4">
            <div className="rounded-xl bg-[#F5F8F3] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email address</p>
              <p className="mt-1 break-all text-sm font-medium text-[#243B2C]">{email}</p>
              <p className="mt-1 text-xs text-slate-400">Email address cannot be changed here.</p>
            </div>

            <label className="block text-sm font-semibold text-slate-700">
              Full name
              <input className={box} required minLength={2} maxLength={80} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Phone number
              <input className={box} type="tel" minLength={6} maxLength={25} value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Enter your phone number" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Address
              <textarea className={box} rows={3} maxLength={250} value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Enter your pickup address" />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">Your profile details are kept with your GreenLoop account.</p>
            <button type="submit" disabled={saving}
              className="w-full rounded-xl bg-[#36583E] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#294532] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
