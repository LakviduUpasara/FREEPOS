import { USER_ROLES, type UserRole } from "@/types/auth";
import type { NavItem } from "@/types/navigation";

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: "layout-dashboard", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.CASHIER, USER_ROLES.INVENTORY_MANAGER] },
  { title: "POS", href: "/pos", icon: "scan-line", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.CASHIER] },
  { title: "Products", href: "/products", icon: "boxes", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.INVENTORY_MANAGER] },
  { title: "Categories", href: "/categories", icon: "tags", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.INVENTORY_MANAGER] },
  { title: "Brands", href: "/brands", icon: "shield-check", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.INVENTORY_MANAGER] },
  { title: "Inventory", href: "/inventory", icon: "warehouse", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.INVENTORY_MANAGER] },
  { title: "Customers", href: "/customers", icon: "users", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.CASHIER] },
  { title: "Suppliers", href: "/suppliers", icon: "truck", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.INVENTORY_MANAGER] },
  { title: "Purchases / GRN", href: "/purchases", icon: "receipt", roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.INVENTORY_MANAGER] },
  { title: "Sales", href: "/sales", icon: "wallet-cards", roles: [USER_ROLES.SUPER_ADMIN] },
  { title: "My Sales", href: "/my-sales", icon: "receipt-text", roles: [USER_ROLES.CASHIER] },
  { title: "Returns", href: "/returns", icon: "rotate-ccw", roles: [USER_ROLES.SUPER_ADMIN] },
  { title: "Expenses", href: "/expenses", icon: "hand-coins", roles: [USER_ROLES.SUPER_ADMIN] },
  { title: "Reports", href: "/reports", icon: "bar-chart-3", roles: [USER_ROLES.SUPER_ADMIN] },
  { title: "Inventory Reports", href: "/inventory-reports", icon: "line-chart", roles: [USER_ROLES.INVENTORY_MANAGER] },
  { title: "Users", href: "/users", icon: "user-cog", roles: [USER_ROLES.SUPER_ADMIN] },
  { title: "Settings", href: "/settings", icon: "settings", roles: [USER_ROLES.SUPER_ADMIN] },
];

export const DASHBOARD_ROUTE = "/dashboard";
export const LOGIN_ROUTE = "/login";
export const FORBIDDEN_ROUTE = "/forbidden";
export const MAINTENANCE_ROUTE = "/maintenance";

export const ROLE_ROUTE_ACCESS: Record<UserRole, string[]> = {
  SUPER_ADMIN: [
    "/dashboard",
    "/pos",
    "/products",
    "/categories",
    "/brands",
    "/inventory",
    "/customers",
    "/suppliers",
    "/purchases",
    "/sales",
    "/returns",
    "/expenses",
    "/reports",
    "/users",
    "/settings",
    "/invoice",
    "/my-sales",
    "/inventory-reports",
  ],
  CASHIER: ["/dashboard", "/pos", "/customers", "/my-sales", "/invoice"],
  INVENTORY_MANAGER: ["/dashboard", "/products", "/categories", "/brands", "/inventory", "/suppliers", "/purchases", "/inventory-reports"],
};
