import { authorizeRequest } from "@/lib/api-auth";
import { createProduct, getProducts } from "@/services/product.service";
import { productSchema } from "@/validations/product.validation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const query = req.nextUrl.searchParams.get("q") || undefined;
  const products = await getProducts(query);
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const product = await createProduct(parsed.data);
    return NextResponse.json({ message: "Product created", product }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to create product" }, { status: 500 });
  }
}
