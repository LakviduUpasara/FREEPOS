import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { GrnForm } from "@/features/pos/components/grn-form";
import { formatCurrency, formatDate } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getProducts } from "@/services/product.service";
import { getPurchases } from "@/services/purchase.service";
import { getSuppliers } from "@/services/master-data.service";

export default async function PurchasesPage() {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const [suppliers, products, purchases] = await Promise.all([getSuppliers(), getProducts(), getPurchases()]);

  return (
    <div className="space-y-6">
      <PageHeader title="Purchases / GRN" description="Create supplier GRN entries and auto-update inventory stock." />
      <GrnForm
        suppliers={suppliers.map((s: any) => ({ _id: String(s._id), name: s.name }))}
        products={products.map((p: any) => ({
          _id: String(p._id),
          name: p.name,
          partNumber: p.partNumber,
          buyPrice: Number(p.buyPrice),
        }))}
      />
      <DataTable
        columns={[
          { key: "supplier", title: "Supplier", render: (row) => row.supplierName },
          { key: "items", title: "Items", render: (row) => row.itemCount },
          { key: "amount", title: "Total", render: (row) => formatCurrency(row.totalAmount) },
          { key: "createdBy", title: "Created By", render: (row) => row.createdBy || "-" },
          { key: "date", title: "Date", render: (row) => formatDate(row.createdAt) },
        ]}
        data={purchases as any[]}
        rowKey={(row) => String((row as any)._id)}
        emptyMessage="No GRN records found."
      />
    </div>
  );
}
