import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MasterDataManager, renderStatus } from "@/features/master-data/components/master-data-manager";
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
          <MasterDataManager
            kind="categories"
            title="Category"
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "description", label: "Description", type: "textarea" },
              { key: "status", label: "Status", type: "select" },
            ]}
            columns={[
              { key: "name", title: "Name", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "description", title: "Description", render: (row) => row.description || "-" },
              { key: "status", title: "Status", render: renderStatus },
            ]}
            rows={categories as any[]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
