import { authorizeRequest } from "@/lib/api-auth";
import { getDashboardSummary } from "@/services/dashboard.service";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "CASHIER", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const summary = await getDashboardSummary(auth.user);
  return NextResponse.json({ summary });
}
