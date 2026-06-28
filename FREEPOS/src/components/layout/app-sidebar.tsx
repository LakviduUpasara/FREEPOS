"use client";

import { NAV_ITEMS } from "@/constants/navigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { useUiStore } from "@/store/ui-store";
import type { AuthUser } from "@/types/auth";
import { cn } from "@/lib/utils";
import { BadgePercent, BarChart3, Boxes, HandCoins, LayoutDashboard, LineChart, Receipt, ReceiptText, RotateCcw, ScanLine, Settings, ShieldCheck, Tags, Truck, UserCog, Users, WalletCards, Warehouse, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const iconMap = {
  "layout-dashboard": LayoutDashboard,
  "scan-line": ScanLine,
  boxes: Boxes,
  tags: Tags,
  "shield-check": ShieldCheck,
  warehouse: Warehouse,
  users: Users,
  truck: Truck,
  receipt: Receipt,
  "wallet-cards": WalletCards,
  "receipt-text": ReceiptText,
  "rotate-ccw": RotateCcw,
  "hand-coins": HandCoins,
  "bar-chart-3": BarChart3,
  "line-chart": LineChart,
  "user-cog": UserCog,
  settings: Settings,
  "badge-percent": BadgePercent,
};

type AppSidebarProps = {
  user: AuthUser;
};

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <>
      {isMobile && sidebarOpen ? (
        <button
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu overlay"
        />
      ) : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform duration-200",
          isMobile ? (sidebarOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          <div>
            <p className="text-sm text-sidebar-foreground/80">Spare Parts POS</p>
            <h2 className="font-semibold">Workshop Control</h2>
          </div>
          {isMobile ? (
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
        <ScrollArea className="flex-1">
          <nav className="space-y-1 p-3">
            {items.map((item) => {
              const Icon = iconMap[item.icon as keyof typeof iconMap] ?? LayoutDashboard;
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                  onClick={() => isMobile && setSidebarOpen(false)}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
      </aside>
    </>
  );
}
