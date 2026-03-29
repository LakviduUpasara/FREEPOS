import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getDashboardSummary } from "@/services/dashboard.service";
import Link from "next/link";

export default async function MySalesPage() {
  const user = await requireCurrentUser(["CASHIER"]);
  const summary = (await getDashboardSummary(user)) as {
    recentInvoices: Array<{
      _id: string;
      invoiceNo: string;
      paymentMethod: string;
      grandTotal: number;
      createdAt: string;
    }>;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My Sales" description="Your billing records and invoice history for the current and previous shifts." />
      <DataTable
        columns={[
          { key: "invoice", title: "Invoice", render: (row) => <span className="font-medium">{row.invoiceNo}</span> },
          { key: "payment", title: "Payment", render: (row) => <Badge variant="secondary">{row.paymentMethod}</Badge> },
          { key: "amount", title: "Total", render: (row) => formatCurrency(row.grandTotal) },
          { key: "date", title: "Date", render: (row) => formatDate(row.createdAt) },
          {
            key: "action",
            title: "Action",
            render: (row) => (
              <Button asChild size="sm" variant="outline">
                <Link href={`/invoice/${row._id}`}>View</Link>
              </Button>
            ),
          },
        ]}
        data={summary.recentInvoices}
        rowKey={(row) => row._id}
      />
    </div>
  );
}
