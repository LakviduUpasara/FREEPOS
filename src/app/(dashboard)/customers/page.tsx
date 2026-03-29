import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
          <DataTable
            columns={[
              { key: "name", title: "Name", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "phone", title: "Phone", render: (row) => row.phone },
              { key: "address", title: "Address", render: (row) => row.address || "-" },
              { key: "vehicle", title: "Vehicle", render: (row) => row.vehicleInfo || "-" },
            ]}
            data={customers as any[]}
            rowKey={(row) => String((row as any)._id)}
            emptyMessage="No customers found."
          />
        </CardContent>
      </Card>
    </div>
  );
}
