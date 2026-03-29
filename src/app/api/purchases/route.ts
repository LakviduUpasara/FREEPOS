import { authorizeRequest } from "@/lib/api-auth";
import { createPurchase, getPurchases } from "@/services/purchase.service";
import { createPurchaseSchema } from "@/validations/purchase.validation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const purchases = await getPurchases();
  return NextResponse.json({ purchases });
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = createPurchaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const purchase = await createPurchase(parsed.data, auth.user);
    return NextResponse.json({ message: "Purchase created", purchase }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to create purchase" }, { status: 500 });
  }
}
