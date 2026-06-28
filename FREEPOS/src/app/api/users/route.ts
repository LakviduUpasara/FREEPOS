import { authorizeRequest } from "@/lib/api-auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { UserModel } from "@/models/User";
import { hashPassword } from "@/services/auth.service";
import { userSchema } from "@/validations/user.validation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  if (!isMongoConfigured) {
    return NextResponse.json({ users: [] });
  }

  await connectToDatabase();
  const users = await UserModel.find({}, { password: 0 }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = userSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const payload = parsed.data;
    const hashedPassword = await hashPassword(payload.password);

    if (!isMongoConfigured) {
      return NextResponse.json(
        {
          user: {
            id: `mock-user-${Date.now()}`,
            fullName: payload.fullName,
            email: payload.email,
            role: payload.role,
            status: payload.status,
          },
        },
        { status: 201 }
      );
    }

    await connectToDatabase();
    const existing = await UserModel.findOne({ email: payload.email.toLowerCase().trim() }).lean();
    if (existing) {
      return NextResponse.json({ message: "Email already exists" }, { status: 409 });
    }

    const user = await UserModel.create({
      fullName: payload.fullName,
      email: payload.email.toLowerCase().trim(),
      password: hashedPassword,
      role: payload.role,
      status: payload.status,
    });

    return NextResponse.json({ user: { ...user.toObject(), password: undefined } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to create user" }, { status: 500 });
  }
}
