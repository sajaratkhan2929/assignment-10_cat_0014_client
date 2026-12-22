import Link from "next/link";
import PublicNav from "@/components/PublicNav";

export default function PublicShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-6 py-10">
        <h1 className="text-3xl font-bold">{title}</h1>
        {children}
      </main>
      <footer className="bg-primary px-6 py-8 text-center text-sm text-ivory">
        <p><Link href="/privacy">Privacy Policy</Link> | <Link href="/terms">Terms</Link></p>
        <p className="mt-2">© {new Date().getFullYear()} GreenLoop</p>
      </footer>
    </div>
  );
}
