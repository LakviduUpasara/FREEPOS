import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/session";
import { getSuppliers } from "@/services/master-data.service";

export default async function SuppliersPage() {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const suppliers = await getSuppliers();

  return (
    <div className="space-y-6">
      <PageHeader title="Suppliers" description="Manage supplier contacts and procurement partners for spare parts." />
      <Card>
        <CardHeader>
          <CardTitle>Supplier Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "name", title: "Supplier", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "phone", title: "Phone", render: (row) => row.phone },
              { key: "email", title: "Email", render: (row) => row.email || "-" },
              { key: "address", title: "Address", render: (row) => row.address || "-" },
              { key: "status", title: "Status", render: (row) => <StatusBadge status={row.status || "ACTIVE"} /> },
            ]}
            data={suppliers as any[]}
            rowKey={(row) => String((row as any)._id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
