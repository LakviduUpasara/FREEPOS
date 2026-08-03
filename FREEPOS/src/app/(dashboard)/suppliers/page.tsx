import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MasterDataManager, renderStatus } from "@/features/master-data/components/master-data-manager";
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
          <MasterDataManager
            kind="suppliers"
            title="Supplier"
            fields={[
              { key: "name", label: "Supplier Name", required: true },
              { key: "phone", label: "Phone", required: true },
              { key: "email", label: "Email" },
              { key: "contactPerson", label: "Contact Person" },
              { key: "address", label: "Address", type: "textarea" },
              { key: "status", label: "Status", type: "select" },
            ]}
            columns={[
              { key: "name", title: "Supplier", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "phone", title: "Phone", render: (row) => row.phone },
              { key: "email", title: "Email", render: (row) => row.email || "-" },
              { key: "address", title: "Address", render: (row) => row.address || "-" },
              { key: "status", title: "Status", render: renderStatus },
            ]}
            rows={suppliers as any[]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
