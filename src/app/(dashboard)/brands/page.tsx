import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/session";
import { getBrands } from "@/services/master-data.service";

export default async function BrandsPage() {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const brands = await getBrands();

  return (
    <div className="space-y-6">
      <PageHeader title="Brands" description="Manage OEM and aftermarket brands available in your spare parts catalog." />
      <Card>
        <CardHeader>
          <CardTitle>Brand Master List</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "name", title: "Brand", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "country", title: "Country", render: (row) => row.country || "-" },
              { key: "status", title: "Status", render: (row) => <StatusBadge status={row.status || "ACTIVE"} /> },
            ]}
            data={brands as any[]}
            rowKey={(row) => String((row as any)._id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
