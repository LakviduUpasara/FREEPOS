import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import type { AuthUser } from "@/types/auth";

type AppShellProps = {
  user: AuthUser;
  children: React.ReactNode;
};

export function AppShell({ user, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-muted/35">
      <AppSidebar user={user} />
      <div className="lg:pl-72">
        <Topbar user={user} />
        <main className="space-y-6 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
