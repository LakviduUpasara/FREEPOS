import { isMaintenanceModeEnabled } from "@/config/maintenance";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function HomePage() {
  if (isMaintenanceModeEnabled()) {
    return null;
  }

  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }
  redirect("/login");
}
