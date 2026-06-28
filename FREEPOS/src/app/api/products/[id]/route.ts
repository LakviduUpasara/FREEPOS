import { authorizeRequest } from "@/lib/api-auth";
import { deleteProduct, getProductById, updateProduct } from "@/services/product.service";
import { productSchema } from "@/validations/product.validation";
import { NextRequest, NextResponse } from "next/server";

type ProductByIdRouteProps = {
  params: Promise<{ id: string }>;
};

export async function GET(req: NextRequest, { params }: ProductByIdRouteProps) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(req: NextRequest, { params }: ProductByIdRouteProps) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = productSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Product updated", product: updated });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: ProductByIdRouteProps) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const { id } = await params;
  await deleteProduct(id);
  return NextResponse.json({ message: "Product deleted" });
}
