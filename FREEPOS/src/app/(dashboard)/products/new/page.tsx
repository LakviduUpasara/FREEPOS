import { PageHeader } from "@/components/shared/page-header";
import { ProductForm } from "@/features/products/components/product-form";
import { requireCurrentUser } from "@/lib/session";
import { getBrands, getCategories, getSuppliers } from "@/services/master-data.service";

export default async function NewProductPage() {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const [categories, brands, suppliers] = await Promise.all([getCategories(), getBrands(), getSuppliers()]);

  return (
    <div className="space-y-6">
      <PageHeader title="Create Product" description="Add a new spare part with compatibility, pricing, and stock profile." />
      <ProductForm
        mode="create"
        categories={categories.map((item: any) => ({ _id: String(item._id), name: item.name }))}
        brands={brands.map((item: any) => ({ _id: String(item._id), name: item.name }))}
        suppliers={suppliers.map((item: any) => ({ _id: String(item._id), name: item.name }))}
      />
    </div>
  );
}
