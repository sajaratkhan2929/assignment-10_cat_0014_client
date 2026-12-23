import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";

export default function PublicShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F1]">
      <PublicNav />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#E8EFE4] px-6 py-8 sm:px-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#55745A]">GreenLoop / Explore</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#243B2C] sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5B665B]">Discover practical ways to manage waste responsibly and keep our communities cleaner.</p>
        </div>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
