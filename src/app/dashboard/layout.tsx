"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string } | undefined;
  const allowed = Boolean(user);

  useEffect(() => {
    if (!isPending && !allowed) router.replace("/login");
  }, [isPending, allowed, router]);

  if (isPending || !allowed) return <p className="p-6">Loading...</p>;
  return <>{children}</>;
}
