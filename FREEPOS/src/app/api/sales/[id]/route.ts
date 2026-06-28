import { authorizeRequest } from "@/lib/api-auth";
import { getSaleById } from "@/services/sale.service";
import { NextRequest, NextResponse } from "next/server";

type SaleByIdRouteProps = {
  params: Promise<{ id: string }>;
};

export async function GET(req: NextRequest, { params }: SaleByIdRouteProps) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "CASHIER"]);
  if (auth.error) return auth.error;

  const { id } = await params;
  const sale = await getSaleById(id);
  if (!sale) {
    return NextResponse.json({ message: "Sale not found" }, { status: 404 });
  }

  return NextResponse.json({ sale });
}
