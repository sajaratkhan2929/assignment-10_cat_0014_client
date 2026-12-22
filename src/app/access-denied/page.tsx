import Link from "next/link";

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Access denied</h1>
      <p>Your account does not have permission to open this page.</p>
      <Link href="/dashboard" className="rounded-lg bg-primary px-5 py-2 text-white">Go to dashboard</Link>
    </main>
  );
}
