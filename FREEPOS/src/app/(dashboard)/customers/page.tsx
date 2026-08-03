import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MasterDataManager } from "@/features/master-data/components/master-data-manager";
import { requireCurrentUser } from "@/lib/session";
import { getCustomers } from "@/services/master-data.service";

export default async function CustomersPage() {
  await requireCurrentUser(["SUPER_ADMIN", "CASHIER"]);
  const customers = await getCustomers();

  return (
    <div className="space-y-6">
      <PageHeader title="Customers" description="Maintain retail and workshop customer profiles with vehicle references." />
      <Card>
        <CardHeader>
          <CardTitle>Customer Registry</CardTitle>
        </CardHeader>
        <CardContent>
          <MasterDataManager
            kind="customers"
            title="Customer"
            fields={[
              { key: "name", label: "Customer Name", required: true },
              { key: "phone", label: "Phone", required: true },
              { key: "address", label: "Address", type: "textarea" },
              { key: "vehicleInfo", label: "Vehicle Info" },
            ]}
            columns={[
              { key: "name", title: "Name", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "phone", title: "Phone", render: (row) => row.phone },
              { key: "address", title: "Address", render: (row) => row.address || "-" },
              { key: "vehicle", title: "Vehicle", render: (row) => row.vehicleInfo || "-" },
            ]}
            rows={customers as any[]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
