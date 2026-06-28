import { PageHeader } from "@/components/shared/page-header";
import { CashierDashboard } from "@/features/dashboard/components/cashier-dashboard";
import { InventoryDashboard } from "@/features/dashboard/components/inventory-dashboard";
import { SuperAdminDashboard } from "@/features/dashboard/components/super-admin-dashboard";
import { requireCurrentUser } from "@/lib/session";
import { getDashboardSummary } from "@/services/dashboard.service";

export default async function DashboardPage() {
  const user = await requireCurrentUser();
  const summary = await getDashboardSummary(user);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={
          user.role === "SUPER_ADMIN"
            ? "Business-wide sales, inventory and operations overview."
            : user.role === "CASHIER"
              ? "Track your shift sales and recent invoices."
              : "Inventory operations overview for stock control and purchases."
        }
      />
      {user.role === "SUPER_ADMIN" ? (
        <SuperAdminDashboard summary={summary as any} />
      ) : user.role === "CASHIER" ? (
        <CashierDashboard summary={summary as any} />
      ) : (
        <InventoryDashboard summary={summary as any} />
      )}
    </div>
  );
}
