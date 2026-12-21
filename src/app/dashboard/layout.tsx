import { authClient } from "@/services/auth-client";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = await authClient.getSession();

  if (!session) {
    redirect("/login");
  }

  // Simple role check logic
  // In a real app, you would fetch user details including role
  // This is a placeholder for the logic
  const userRole = session.user.role; 

  return <>{children}</>;
}
