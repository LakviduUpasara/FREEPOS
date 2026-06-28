import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getSales } from "@/services/sale.service";
import Link from "next/link";

export default async function SalesPage() {
  await requireCurrentUser(["SUPER_ADMIN"]);
  const sales = await getSales();

  return (
    <div className="space-y-6">
      <PageHeader title="Sales History" description="Track all invoices by date, payment method and cashier activity." />
      <DataTable
        columns={[
          { key: "invoice", title: "Invoice", render: (row) => <span className="font-medium">{row.invoiceNo}</span> },
          { key: "customer", title: "Customer", render: (row) => row.customerName || "Walk-in Customer" },
          { key: "cashier", title: "Cashier", render: (row) => row.cashierName || "-" },
          { key: "payment", title: "Payment", render: (row) => <Badge variant="secondary">{row.paymentMethod}</Badge> },
          { key: "amount", title: "Total", render: (row) => formatCurrency(row.grandTotal) },
          { key: "date", title: "Date", render: (row) => formatDate(row.createdAt) },
          {
            key: "action",
            title: "Action",
            render: (row) => (
              <Button asChild variant="outline" size="sm">
                <Link href={`/invoice/${row._id}`}>View Invoice</Link>
              </Button>
            ),
          },
        ]}
        data={sales as any[]}
        rowKey={(row) => String((row as any)._id)}
      />
    </div>
  );
}
