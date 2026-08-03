import { authorizeRequest } from "@/lib/api-auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { BrandModel } from "@/models/Brand";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await req.json();
    if (!body.name) {
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }

    if (!isMongoConfigured) {
      return NextResponse.json({ brand: { _id: id, name: body.name, country: body.country || "", status: body.status || "ACTIVE" } });
    }

    await connectToDatabase();
    const brand = await BrandModel.findByIdAndUpdate(id, { name: body.name, country: body.country || "", status: body.status || "ACTIVE" }, { new: true });
    return NextResponse.json({ brand });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to update brand" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (isMongoConfigured) {
    await connectToDatabase();
    await BrandModel.findByIdAndDelete(id);
  }

  return NextResponse.json({ ok: true });
}
