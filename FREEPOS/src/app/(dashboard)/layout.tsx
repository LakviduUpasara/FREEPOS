import { AppShell } from "@/components/layout/app-shell";
import { isMaintenanceModeEnabled } from "@/config/maintenance";
import { requireCurrentUser } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (isMaintenanceModeEnabled()) {
    return null;
  }

  const user = await requireCurrentUser();

  return <AppShell user={user}>{children}</AppShell>;
}
