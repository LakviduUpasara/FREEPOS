import { PageHeader } from "@/components/shared/page-header";
import { ProductForm } from "@/features/products/components/product-form";
import { requireCurrentUser } from "@/lib/session";
import { getBrands, getCategories, getSuppliers } from "@/services/master-data.service";
import { getProductById } from "@/services/product.service";
import { notFound } from "next/navigation";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const { id } = await params;
  const [categories, brands, suppliers, product] = await Promise.all([getCategories(), getBrands(), getSuppliers(), getProductById(id)]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Edit Product" description="Update catalog details, pricing, stock and supplier references." />
      <ProductForm
        mode="edit"
        initialData={{
          ...product,
          _id: String((product as any)._id),
          categoryId: String((product as any).categoryId),
          brandId: String((product as any).brandId),
          supplierId: String((product as any).supplierId),
        }}
        categories={categories.map((item: any) => ({ _id: String(item._id), name: item.name }))}
        brands={brands.map((item: any) => ({ _id: String(item._id), name: item.name }))}
        suppliers={suppliers.map((item: any) => ({ _id: String(item._id), name: item.name }))}
      />
    </div>
  );
}
