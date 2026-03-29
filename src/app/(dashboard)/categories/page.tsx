import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/session";
import { getCategories } from "@/services/master-data.service";

export default async function CategoriesPage() {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <PageHeader title="Categories" description="Organize spare parts into operational catalog categories." />
      <Card>
        <CardHeader>
          <CardTitle>Category Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "name", title: "Name", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "description", title: "Description", render: (row) => row.description || "-" },
              { key: "status", title: "Status", render: (row) => <StatusBadge status={row.status || "ACTIVE"} /> },
            ]}
            data={categories as any[]}
            rowKey={(row) => String((row as any)._id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
