import { isMaintenanceModeEnabled } from "@/config/maintenance";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentUser } from "@/lib/session";
import { Wrench } from "lucide-react";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  if (isMaintenanceModeEnabled()) {
    return null;
  }

  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-100 via-white to-zinc-100 p-4 dark:from-zinc-950 dark:via-zinc-900 dark:to-blue-950/20">
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-6xl gap-8 lg:grid-cols-2">
        <div className="hidden rounded-2xl border border-white/40 bg-white/75 p-10 backdrop-blur lg:flex lg:flex-col lg:justify-between dark:border-zinc-800 dark:bg-zinc-900/70">
          <div>
            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Wrench className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Spare Parts POS System</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Automotive parts billing, stock control, suppliers, GRN, and reports in one production-ready platform.
            </p>
          </div>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>Role-based access control for `SUPER_ADMIN`, `CASHIER`, and `INVENTORY_MANAGER`.</p>
            <p>Optimized for fast billing, stock accuracy, and audit-friendly workflows.</p>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
