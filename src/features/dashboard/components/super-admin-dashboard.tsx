import { DataTable } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AlertTriangle, Boxes, DollarSign, Truck, Users } from "lucide-react";

type SuperAdminDashboardProps = {
  summary: {
    totalSales: number;
    totalProducts: number;
    lowStockItems: number;
    totalCustomers: number;
    totalSuppliers: number;
    recentSales: Array<{
      _id: string;
      invoiceNo: string;
      grandTotal: number;
      paymentMethod: string;
      createdAt: string;
    }>;
    inventoryAlerts?: Array<{
      _id: string;
      name: string;
      stockQty: number;
      minStockLevel: number;
    }>;
  };
};

export function SuperAdminDashboard({ summary }: SuperAdminDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Sales" value={summary.totalSales} asCurrency icon={DollarSign} />
        <StatCard title="Total Products" value={summary.totalProducts} icon={Boxes} />
        <StatCard title="Low Stock Items" value={summary.lowStockItems} icon={AlertTriangle} hint="Needs immediate replenishment" />
        <StatCard title="Customers" value={summary.totalCustomers} icon={Users} />
        <StatCard title="Suppliers" value={summary.totalSuppliers} icon={Truck} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={[
                { key: "invoice", title: "Invoice", render: (row) => row.invoiceNo },
                { key: "date", title: "Date", render: (row) => formatDate(row.createdAt) },
                { key: "payment", title: "Payment", render: (row) => <Badge variant="secondary">{row.paymentMethod}</Badge> },
                { key: "amount", title: "Amount", className: "text-right", render: (row) => <span className="font-semibold">{formatCurrency(row.grandTotal)}</span> },
              ]}
              data={summary.recentSales}
              rowKey={(row) => row._id}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Inventory Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {summary.inventoryAlerts?.slice(0, 8).map((item) => (
              <div key={item._id} className="rounded-md border p-3">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  Stock {item.stockQty} / Minimum {item.minStockLevel}
                </p>
              </div>
            ))}
            {!summary.inventoryAlerts?.length ? <p className="text-sm text-muted-foreground">No low stock alerts.</p> : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
