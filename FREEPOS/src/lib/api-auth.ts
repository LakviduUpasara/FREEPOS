import { getAuthCookieName, tokenPayloadToUser, verifyAuthToken } from "@/lib/auth";
import type { AuthUser, UserRole } from "@/types/auth";
import { NextRequest, NextResponse } from "next/server";

type AuthResult =
  | {
      user: AuthUser;
      error: null;
    }
  | {
      user: null;
      error: NextResponse;
    };

export async function authorizeRequest(req: NextRequest, allowedRoles?: UserRole[]): Promise<AuthResult> {
  const token = req.cookies.get(getAuthCookieName())?.value;

  if (!token) {
    return {
      user: null,
      error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
  }

  try {
    const payload = await verifyAuthToken(token);
    const user = tokenPayloadToUser(payload);

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return {
        user: null,
        error: NextResponse.json({ message: "Forbidden" }, { status: 403 }),
      };
    }

    return { user, error: null };
  } catch {
    return {
      user: null,
      error: NextResponse.json({ message: "Invalid token" }, { status: 401 }),
    };
  }
}
