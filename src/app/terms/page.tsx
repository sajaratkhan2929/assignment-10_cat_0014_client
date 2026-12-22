import PublicShell from "@/components/PublicShell";

export default function Page() {
  return (
    <PublicShell title="Terms of Service">
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Requests</h2>
        <p className="mt-1 text-sm">Give accurate addresses and waste details. You can cancel before collection starts.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Fees</h2>
        <p className="mt-1 text-sm">The final fee is based on the collected weight and the price saved with your request.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Restrictions</h2>
        <p className="mt-1 text-sm">Do not include hazardous or illegal material unless a category allows it.</p>
      </section>
    </PublicShell>
  );
}
