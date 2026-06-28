import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { formatCurrency } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getProducts } from "@/services/product.service";
import { AlertTriangle, Boxes, Warehouse } from "lucide-react";

export default async function InventoryReportsPage() {
  await requireCurrentUser(["INVENTORY_MANAGER"]);
  const products = await getProducts();
  const lowStock = products.filter((p: any) => Number(p.stockQty) <= Number(p.minStockLevel));
  const valuation = products.reduce((sum: number, p: any) => sum + Number(p.stockQty) * Number(p.buyPrice), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory Reports" description="Operational inventory reports focused on stock health and valuation." />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total SKUs" value={products.length} icon={Boxes} />
        <StatCard title="Low Stock SKUs" value={lowStock.length} icon={AlertTriangle} />
        <StatCard title="Inventory Value" value={valuation} asCurrency icon={Warehouse} />
      </div>
      <DataTable
        columns={[
          { key: "product", title: "Product", render: (row) => row.name },
          { key: "part", title: "Part Number", render: (row) => row.partNumber },
          { key: "buy", title: "Buy Price", render: (row) => formatCurrency(row.buyPrice) },
          { key: "stock", title: "Stock", render: (row) => row.stockQty },
          { key: "value", title: "Stock Value", render: (row) => formatCurrency(row.buyPrice * row.stockQty) },
        ]}
        data={products as any[]}
        rowKey={(row) => String((row as any)._id)}
      />
    </div>
  );
}
