import { authorizeRequest } from "@/lib/api-auth";
import { createSupplier, getSuppliers } from "@/services/master-data.service";
import { supplierSchema } from "@/validations/supplier.validation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const suppliers = await getSuppliers();
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = supplierSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }
    const supplier = await createSupplier(parsed.data);
    return NextResponse.json({ supplier }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to create supplier" }, { status: 500 });
  }
}
