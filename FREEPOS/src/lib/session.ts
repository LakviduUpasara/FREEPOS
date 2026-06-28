import { getAuthCookieName, tokenPayloadToUser, verifyAuthToken } from "@/lib/auth";
import type { AuthUser, UserRole } from "@/types/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAuthCookieName())?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = await verifyAuthToken(token);
    return tokenPayloadToUser(payload);
  } catch {
    return null;
  }
});

export async function requireCurrentUser(roles?: UserRole[]): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (roles && !roles.includes(user.role)) {
    redirect("/forbidden");
  }

  return user;
}
