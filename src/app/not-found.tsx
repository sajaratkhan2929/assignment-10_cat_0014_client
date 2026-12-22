import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-10 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p>The page you opened does not exist.</p>
      <Link href="/" className="font-semibold text-primary underline">Go to the home page</Link>
    </main>
  );
}
