import { PageHeader } from "@/components/shared/page-header";
import { PosTerminal } from "@/features/pos/components/pos-terminal";
import { requireCurrentUser } from "@/lib/session";
import { getCustomers } from "@/services/master-data.service";
import { getProducts } from "@/services/product.service";

export default async function PosPage() {
  await requireCurrentUser(["SUPER_ADMIN", "CASHIER"]);
  const [products, customers] = await Promise.all([getProducts(), getCustomers()]);

  return (
    <div className="space-y-6">
      <PageHeader title="POS Billing" description="Fast keyboard-first spare parts billing with real-time stock updates." />
      <PosTerminal
        products={products.map((item: any) => ({
          ...item,
          _id: String(item._id),
          categoryId: String(item.categoryId),
          brandId: String(item.brandId),
          supplierId: String(item.supplierId),
          createdAt: String(item.createdAt),
        }))}
        customers={customers.map((customer: any) => ({
          _id: String(customer._id),
          name: customer.name,
          phone: customer.phone,
        }))}
      />
    </div>
  );
}
