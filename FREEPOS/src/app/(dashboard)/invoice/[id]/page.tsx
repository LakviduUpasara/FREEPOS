import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";
import { getSaleById } from "@/services/sale.service";
import { InvoicePrintActions } from "@/features/pos/components/invoice-print-actions";
import { notFound } from "next/navigation";

type InvoicePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ print?: string }>;
};

export default async function InvoicePage({ params, searchParams }: InvoicePageProps) {
  await requireCurrentUser(["SUPER_ADMIN", "CASHIER"]);
  const { id } = await params;
  const query = await searchParams;
  const sale = await getSaleById(id);

  if (!sale) {
    notFound();
  }

  const items = Array.isArray((sale as any).items) ? ((sale as any).items as any[]) : [];
  const subtotal = Number((sale as any).subtotal ?? (sale as any).grandTotal ?? 0);
  const discount = Number((sale as any).discount ?? 0);
  const grandTotal = Number((sale as any).grandTotal ?? 0);
  const paidAmount = Number((sale as any).paidAmount ?? grandTotal);
  const balanceAmount = Number((sale as any).balanceAmount ?? 0);

  return (
    <div className="space-y-4">
      <InvoicePrintActions autoPrint={query.print === "true"} />
      <Card className="mx-auto w-full max-w-4xl print:border-none print:shadow-none">
        <CardHeader className="border-b">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">Spare Parts POS System</CardTitle>
              <p className="text-sm text-muted-foreground">No. 28, Main Street, Colombo</p>
              <p className="text-sm text-muted-foreground">+94 11 222 3344</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Invoice</p>
              <p className="text-lg font-semibold">{(sale as any).invoiceNo}</p>
              <p className="text-xs text-muted-foreground">{formatDate((sale as any).createdAt || new Date())}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 py-6">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Customer</p>
              <p className="font-medium">{(sale as any).customer?.name || (sale as any).customerName || "Walk-in Customer"}</p>
              <p className="text-sm text-muted-foreground">{(sale as any).customer?.phone || "-"}</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Cashier</p>
              <p className="font-medium">{(sale as any).cashier?.fullName || (sale as any).cashierName || "-"}</p>
              <p className="text-sm text-muted-foreground">Payment: {(sale as any).paymentMethod}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-3 py-2 text-left">Item</th>
                  <th className="px-3 py-2 text-right">Qty</th>
                  <th className="px-3 py-2 text-right">Unit</th>
                  <th className="px-3 py-2 text-right">Discount</th>
                  <th className="px-3 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.length ? (
                  items.map((item, index) => (
                    <tr key={`${item.productId}-${index}`} className="border-t">
                      <td className="px-3 py-2">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.partNumber}</p>
                      </td>
                      <td className="px-3 py-2 text-right">{item.quantity}</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(item.discount || 0)}</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(item.lineTotal || item.quantity * item.unitPrice)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-3 py-4 text-center text-muted-foreground" colSpan={5}>
                      Invoice details unavailable for this record.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="ml-auto w-full max-w-sm space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Discount</span>
              <span>{formatCurrency(discount)}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-2 text-base font-semibold">
              <span>Grand Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Paid</span>
              <span>{formatCurrency(paidAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Balance</span>
              <span>{formatCurrency(balanceAmount)}</span>
            </div>
          </div>

          <p className="border-t pt-4 text-center text-xs text-muted-foreground">Thank you for choosing our spare parts shop.</p>
        </CardContent>
      </Card>
    </div>
  );
}
