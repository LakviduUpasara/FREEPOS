import { MaintenanceView } from "@/components/shared/maintenance-view";
import { MAINTENANCE_CONFIG } from "@/config/maintenance";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${MAINTENANCE_CONFIG.badge} | ${MAINTENANCE_CONFIG.appName}`,
  description: MAINTENANCE_CONFIG.message,
};

export default function MaintenancePage() {
  return <MaintenanceView />;
}
