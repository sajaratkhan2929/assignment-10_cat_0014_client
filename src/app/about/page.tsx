import PublicShell from "@/components/PublicShell";

export default function Page() {
  return (
    <PublicShell title="About us">
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Our aim</h2>
        <p className="mt-1 text-sm">GreenLoop helps households in Bangladesh send waste to the right place.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">How it works</h2>
        <p className="mt-1 text-sm">Request a pickup, get approval, have it collected, pay, and follow the recycling result.</p>
      </section>
    </PublicShell>
  );
}
