"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string } | undefined;
  const allowed = user?.role === "OPERATOR";

  useEffect(() => {
    if (!isPending && !allowed) router.replace("/dashboard");
  }, [isPending, allowed, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;
  return <div className="p-6 bg-slate-50 min-h-screen">{children}</div>;
}
