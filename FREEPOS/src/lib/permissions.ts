import { ROLE_ROUTE_ACCESS } from "@/constants/navigation";
import type { UserRole } from "@/types/auth";

export function canAccessRoute(role: UserRole, pathname: string) {
  if (pathname === "/") return true;
  const allowedPrefixes = ROLE_ROUTE_ACCESS[role] ?? [];
  return allowedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
