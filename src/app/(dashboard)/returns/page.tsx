import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { requireCurrentUser } from "@/lib/session";
import { RotateCcw } from "lucide-react";

export default async function ReturnsPage() {
  await requireCurrentUser(["SUPER_ADMIN"]);

  return (
    <div className="space-y-6">
      <PageHeader title="Returns" description="Track returned items and reverse inventory movement with approval workflows." />
      <EmptyState
        title="Returns workflow scaffold is ready"
        description="Return handling structure is prepared for future policy rules, approval flow, and invoice-linked reverse entries."
        icon={RotateCcw}
      />
    </div>
  );
}
