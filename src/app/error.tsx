"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md space-y-3 p-10 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p>This page could not be shown.</p>
      <button type="button" onClick={reset} className="rounded-xl bg-primary px-4 py-2 font-semibold text-white">Try again</button>
    </main>
  );
}
