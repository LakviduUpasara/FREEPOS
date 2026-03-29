import { DataTable } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Boxes, Truck, Warehouse } from "lucide-react";

type InventoryDashboardProps = {
  summary: {
    totalProducts: number;
    lowStockItems: Array<{
      _id: string;
      name: string;
      stockQty: number;
      minStockLevel: number;
    }>;
    supplierCount: number;
    monthlyPurchase: number;
  };
};

export function InventoryDashboard({ summary }: InventoryDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Total Products" value={summary.totalProducts} icon={Boxes} />
        <StatCard title="Low Stock Items" value={summary.lowStockItems.length} icon={AlertTriangle} />
        <StatCard title="Suppliers" value={summary.supplierCount} icon={Truck} />
        <StatCard title="Monthly Purchase" value={summary.monthlyPurchase} asCurrency icon={Warehouse} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Low Stock Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "name", title: "Product", render: (row) => row.name },
              { key: "stock", title: "Current Stock", render: (row) => row.stockQty },
              { key: "min", title: "Min Level", render: (row) => row.minStockLevel },
              { key: "gap", title: "Reorder Gap", render: (row) => row.minStockLevel - row.stockQty },
            ]}
            data={summary.lowStockItems}
            rowKey={(row) => row._id}
          />
        </CardContent>
      </Card>
    </div>
  );
}
