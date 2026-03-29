import type { UserRole } from "@/types/auth";

export type NavItem = {
  title: string;
  href: string;
  icon: string;
  roles: UserRole[];
};
