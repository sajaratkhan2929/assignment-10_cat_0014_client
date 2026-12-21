import { authClient } from "@/services/auth-client";
import { redirect } from "next/navigation";

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = await authClient.getSession();

  if (!session || session.user.role !== "operator") {
    redirect("/dashboard");
  }

  return <div className="p-6 bg-slate-50 min-h-screen">{children}</div>;
}
