import { DataTable } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Clock, ReceiptText, ShoppingCart } from "lucide-react";
import Link from "next/link";

type CashierDashboardProps = {
  summary: {
    todaySales: number;
    recentInvoices: Array<{
      _id: string;
      invoiceNo: string;
      grandTotal: number;
      paymentMethod: string;
      createdAt: string;
    }>;
  };
};

export function CashierDashboard({ summary }: CashierDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Today Sales" value={summary.todaySales} asCurrency icon={ShoppingCart} />
        <StatCard title="Invoices Today" value={summary.recentInvoices.length} icon={ReceiptText} />
        <StatCard title="Shift Activity" value="Active" icon={Clock} hint="Your billing workstation is ready." />
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent Invoices</CardTitle>
          <Button asChild>
            <Link href="/pos">Open POS</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "invoice", title: "Invoice", render: (row) => row.invoiceNo },
              { key: "date", title: "Date", render: (row) => formatDate(row.createdAt) },
              { key: "payment", title: "Payment", render: (row) => row.paymentMethod },
              { key: "amount", title: "Amount", className: "text-right", render: (row) => formatCurrency(row.grandTotal) },
            ]}
            data={summary.recentInvoices}
            rowKey={(row) => row._id}
          />
        </CardContent>
      </Card>
    </div>
  );
}
