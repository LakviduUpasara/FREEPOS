import { authorizeRequest } from "@/lib/api-auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { CategoryModel } from "@/models/Category";
import { getCategories } from "@/services/master-data.service";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN", "INVENTORY_MANAGER"]);
  if (auth.error) return auth.error;

  const categories = await getCategories();
  return NextResponse.json({ categories });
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
      return NextResponse.json({ category: { _id: `mock-category-${Date.now()}`, name: body.name, status: "ACTIVE" } }, { status: 201 });
    }

    await connectToDatabase();
    const category = await CategoryModel.create({
      name: body.name,
      description: body.description || "",
      status: body.status || "ACTIVE",
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to create category" }, { status: 500 });
  }
}
