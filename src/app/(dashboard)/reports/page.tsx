import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { formatCurrency } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getReportSummary } from "@/services/report.service";
import { AlertTriangle, BarChart3, Boxes, ShoppingBag, TrendingUp } from "lucide-react";

export default async function ReportsPage() {
  await requireCurrentUser(["SUPER_ADMIN"]);
  const report = await getReportSummary();

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Daily and monthly business intelligence across sales, purchases, and stock health." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Daily Sales" value={report.dailySales} asCurrency icon={BarChart3} />
        <StatCard title="Monthly Sales" value={report.monthlySales} asCurrency icon={TrendingUp} />
        <StatCard title="Purchase Summary" value={report.purchaseSummary} asCurrency icon={ShoppingBag} />
        <StatCard title="Inventory Value" value={report.inventoryValue} asCurrency icon={Boxes} />
        <StatCard title="Low Stock Count" value={report.lowStock.length} icon={AlertTriangle} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            { key: "name", title: "Top Selling Product", render: (row) => row.name },
            { key: "qty", title: "Qty Sold", render: (row) => row.qty },
            { key: "rev", title: "Revenue", render: (row) => formatCurrency(row.revenue) },
          ]}
          data={report.topSelling as any[]}
          rowKey={(row, index) => `${row._id || row.name || "item"}-${index}`}
          emptyMessage="No top-selling data available."
        />
        <DataTable
          columns={[
            { key: "name", title: "Low Stock Product", render: (row) => row.name },
            { key: "stock", title: "Current", render: (row) => row.stockQty },
            { key: "min", title: "Min", render: (row) => row.minStockLevel },
            { key: "gap", title: "Gap", render: (row) => row.minStockLevel - row.stockQty },
          ]}
          data={report.lowStock as any[]}
          rowKey={(row) => String((row as any)._id)}
          emptyMessage="No low-stock items."
        />
      </div>
    </div>
  );
}
