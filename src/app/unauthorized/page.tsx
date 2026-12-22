import Link from "next/link";

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Unauthorized</h1>
      <p>Please sign in to see this page.</p>
      <Link href="/login" className="rounded-lg bg-primary px-5 py-2 text-white">Sign in</Link>
    </main>
  );
}
