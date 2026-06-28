import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getProducts } from "@/services/product.service";
import { AlertTriangle, Warehouse } from "lucide-react";

type InventoryPageProps = {
  searchParams: Promise<{ lowStock?: string }>;
};

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const params = await searchParams;
  const allProducts = await getProducts();
  const products = params.lowStock
    ? allProducts.filter((product: any) => Number(product.stockQty) <= Number(product.minStockLevel))
    : allProducts;

  const lowStockCount = allProducts.filter((product: any) => Number(product.stockQty) <= Number(product.minStockLevel)).length;
  const stockValuation = allProducts.reduce((sum: number, item: any) => sum + Number(item.buyPrice) * Number(item.stockQty), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" description="Monitor stock levels, low stock alerts, and valuation for spare parts inventory." />
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard title="Low Stock Items" value={lowStockCount} icon={AlertTriangle} hint="Below minimum threshold" />
        <StatCard title="Stock Valuation" value={stockValuation} asCurrency icon={Warehouse} />
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Stock Overview</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={params.lowStock ? "default" : "secondary"}>{params.lowStock ? "Low Stock Filter: ON" : "All Items"}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "name", title: "Product", render: (row) => row.name },
              { key: "part", title: "Part No", render: (row) => row.partNumber },
              { key: "brand", title: "Brand", render: (row) => row.brandName || "-" },
              { key: "stock", title: "Stock", render: (row) => row.stockQty },
              { key: "min", title: "Min Level", render: (row) => row.minStockLevel },
              {
                key: "status",
                title: "Alert",
                render: (row) =>
                  Number(row.stockQty) <= Number(row.minStockLevel) ? (
                    <Badge className="bg-amber-500 text-white hover:bg-amber-500">Low</Badge>
                  ) : (
                    <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">Healthy</Badge>
                  ),
              },
              { key: "value", title: "Value", className: "text-right", render: (row) => formatCurrency(row.buyPrice * row.stockQty) },
            ]}
            data={products as any[]}
            rowKey={(row) => String((row as any)._id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
