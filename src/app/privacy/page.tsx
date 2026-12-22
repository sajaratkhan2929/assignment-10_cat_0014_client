import PublicShell from "@/components/PublicShell";

export default function Page() {
  return (
    <PublicShell title="Privacy Policy">
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">What we collect</h2>
        <p className="mt-1 text-sm">Your name, contact details, pickup address, request details, uploaded photos and payment records.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">How we use it</h2>
        <p className="mt-1 text-sm">To arrange collection, take payment and show your history. Uploaded photos are stored with ImgBB, and payments are handled by SSLCommerz.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">AI assistant</h2>
        <p className="mt-1 text-sm">Messages you type in the assistant are sent to Google Gemini. Do not include private information.</p>
      </section>
    </PublicShell>
  );
}
