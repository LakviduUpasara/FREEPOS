import { authorizeRequest } from "@/lib/api-auth";
import { createSale, getSales } from "@/services/sale.service";
import { createSaleSchema } from "@/validations/sale.validation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "CASHIER"]);
  if (auth.error) return auth.error;

  const sales = await getSales();
  if (auth.user.role === "CASHIER") {
    const filtered = sales.filter((sale: any) => sale.cashierName === auth.user.fullName);
    return NextResponse.json({ sales: filtered });
  }

  return NextResponse.json({ sales });
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "CASHIER"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = createSaleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const sale = await createSale(parsed.data, auth.user);
    return NextResponse.json({ message: "Sale completed", sale }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to complete sale" }, { status: 500 });
  }
}
