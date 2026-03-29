import { AppShell } from "@/components/layout/app-shell";
import { requireCurrentUser } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCurrentUser();

  return <AppShell user={user}>{children}</AppShell>;
}
