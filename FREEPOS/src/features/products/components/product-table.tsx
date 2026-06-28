"use client";

import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { ProductItem } from "@/types/product";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type ProductTableProps = {
  products: ProductItem[];
};

export function ProductTable({ products }: ProductTableProps) {
  const router = useRouter();

  const onDelete = async (id: string) => {
    if (!window.confirm("Delete this product?")) {
      return;
    }

    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      toast.error("Failed to delete product");
      return;
    }

    toast.success("Product deleted");
    router.refresh();
  };

  return (
    <DataTable
      columns={[
        {
          key: "name",
          title: "Product",
          render: (row) => (
            <div>
              <p className="font-medium">{row.name}</p>
              <p className="text-xs text-muted-foreground">{row.partNumber}</p>
            </div>
          ),
        },
        {
          key: "meta",
          title: "Brand / Category",
          render: (row) => (
            <div>
              <p>{row.brandName}</p>
              <p className="text-xs text-muted-foreground">{row.categoryName}</p>
            </div>
          ),
        },
        {
          key: "pricing",
          title: "Buy / Sell",
          render: (row) => (
            <div>
              <p className="text-xs text-muted-foreground">{formatCurrency(row.buyPrice)}</p>
              <p className="font-medium text-primary">{formatCurrency(row.sellPrice)}</p>
            </div>
          ),
        },
        {
          key: "stock",
          title: "Stock",
          render: (row) => (
            <div>
              <p className="font-medium">{row.stockQty}</p>
              <p className="text-xs text-muted-foreground">Min {row.minStockLevel}</p>
            </div>
          ),
        },
        {
          key: "status",
          title: "Status",
          render: (row) => <StatusBadge status={row.status} />,
        },
        {
          key: "action",
          title: "Action",
          className: "text-right",
          render: (row) => (
            <div className="flex justify-end gap-2">
              <Button asChild size="icon" variant="outline">
                <Link href={`/products/${row._id}/edit`}>
                  <Pencil className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="icon" variant="outline" onClick={() => onDelete(row._id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ),
        },
      ]}
      data={products}
      rowKey={(row) => row._id}
      emptyMessage="No products found."
    />
  );
}
