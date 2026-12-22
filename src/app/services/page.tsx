import CategoryGrid from "@/components/CategoryGrid";
import PublicShell from "@/components/PublicShell";

export default function Page() {
  return (
    <PublicShell title="Services">
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Doorstep pickup</h2>
        <p className="mt-1 text-sm">Choose your waste types, area, date and time, and an Operator collects from your address.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Fair pricing</h2>
        <p className="mt-1 text-sm">You see an estimate first. The final fee uses the weight actually collected.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Online payment</h2>
        <p className="mt-1 text-sm">Pay securely through SSLCommerz after collection.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Recycling records</h2>
        <p className="mt-1 text-sm">See how much of your waste was recyclable after processing.</p>
      </section>
      <h2 className="pt-6 text-2xl font-bold">What you can send us</h2>
      <CategoryGrid />
    </PublicShell>
  );
}
