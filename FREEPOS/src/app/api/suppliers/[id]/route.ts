import { authorizeRequest } from "@/lib/api-auth";
import { deleteSupplier, updateSupplier } from "@/services/master-data.service";
import { supplierSchema } from "@/validations/supplier.validation";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const parsed = supplierSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const supplier = await updateSupplier(id, parsed.data);
    return NextResponse.json({ supplier });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to update supplier" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const { id } = await params;
  await deleteSupplier(id);
  return NextResponse.json({ ok: true });
}
