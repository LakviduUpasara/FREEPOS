import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MasterDataManager, renderStatus } from "@/features/master-data/components/master-data-manager";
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
          <MasterDataManager
            kind="brands"
            title="Brand"
            fields={[
              { key: "name", label: "Brand Name", required: true },
              { key: "country", label: "Country" },
              { key: "status", label: "Status", type: "select" },
            ]}
            columns={[
              { key: "name", title: "Brand", render: (row) => <span className="font-medium">{row.name}</span> },
              { key: "country", title: "Country", render: (row) => row.country || "-" },
              { key: "status", title: "Status", render: renderStatus },
            ]}
            rows={brands as any[]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
