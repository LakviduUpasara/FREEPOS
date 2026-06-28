import { authorizeRequest } from "@/lib/api-auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { UserModel } from "@/models/User";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const statusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type UpdateUserStatusRouteProps = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, { params }: UpdateUserStatusRouteProps) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    if (!isMongoConfigured) {
      return NextResponse.json({ message: "Status updated (mock mode)" });
    }

    await connectToDatabase();
    const user = await UserModel.findByIdAndUpdate(id, { status: parsed.data.status }, { new: true });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Status updated" });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to update status" }, { status: 500 });
  }
}
