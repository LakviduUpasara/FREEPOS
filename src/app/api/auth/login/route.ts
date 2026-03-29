import { getAuthCookieName, signAuthToken } from "@/lib/auth";
import { loginWithEmailPassword } from "@/services/auth.service";
import { loginSchema } from "@/validations/auth.validation";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid login payload", errors: parsed.error.flatten() }, { status: 400 });
    }

    const user = await loginWithEmailPassword(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
    }

    const token = await signAuthToken({
      sub: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    const response = NextResponse.json({ message: "Login successful", user });
    response.cookies.set(getAuthCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}
