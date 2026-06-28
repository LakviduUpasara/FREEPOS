import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "@/features/dashboard/components/settings-form";
import { requireCurrentUser } from "@/lib/session";

export default async function SettingsPage() {
  await requireCurrentUser(["SUPER_ADMIN"]);

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Control shop profile, invoice formatting, and future tax/printer configuration." />
      <SettingsForm />
    </div>
  );
}
