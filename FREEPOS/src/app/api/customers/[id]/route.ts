import { authorizeRequest } from "@/lib/api-auth";
import { deleteCustomer, updateCustomer } from "@/services/master-data.service";
import { customerSchema } from "@/validations/customer.validation";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "CASHIER"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const parsed = customerSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const customer = await updateCustomer(id, parsed.data);
    return NextResponse.json({ customer });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to update customer" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "CASHIER"]);
  if (auth.error) return auth.error;

  const { id } = await params;
  await deleteCustomer(id);
  return NextResponse.json({ ok: true });
}
