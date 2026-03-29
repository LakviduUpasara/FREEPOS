import { ProductTable } from "@/features/products/components/product-table";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { requireCurrentUser } from "@/lib/session";
import { getProducts } from "@/services/product.service";

type ProductsPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await requireCurrentUser(["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  const params = await searchParams;
  const products = await getProducts(params.q);

  return (
    <div className="space-y-6">
      <PageHeader title="Products" description="Manage automotive spare part catalog, pricing, and stock thresholds." actionLabel="Add Product" actionHref="/products/new" />
      <form className="max-w-md">
        <Input name="q" defaultValue={params.q} placeholder="Search by name, part number, barcode" />
      </form>
      <ProductTable
        products={products.map((item: any) => ({
          ...item,
          _id: String(item._id),
          categoryId: String(item.categoryId),
          brandId: String(item.brandId),
          supplierId: String(item.supplierId),
          createdAt: String(item.createdAt),
        }))}
      />
    </div>
  );
}
