import { USER_ROLES } from "@/types/auth";

export const ROLE_LABEL: Record<(typeof USER_ROLES)[keyof typeof USER_ROLES], string> = {
  SUPER_ADMIN: "Super Admin",
  CASHIER: "Cashier",
  INVENTORY_MANAGER: "Inventory Manager",
};
