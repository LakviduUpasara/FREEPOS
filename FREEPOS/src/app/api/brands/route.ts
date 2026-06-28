import { authorizeRequest } from "@/lib/api-auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { BrandModel } from "@/models/Brand";
import { getBrands } from "@/services/master-data.service";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const brands = await getBrands();
  return NextResponse.json({ brands });
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    if (!body.name) {
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }

    if (!isMongoConfigured) {
      return NextResponse.json({ brand: { _id: `mock-brand-${Date.now()}`, name: body.name, country: body.country || "", status: "ACTIVE" } }, { status: 201 });
    }

    await connectToDatabase();
    const brand = await BrandModel.create({
      name: body.name,
      country: body.country || "",
      status: body.status || "ACTIVE",
    });

    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to create brand" }, { status: 500 });
  }
}
