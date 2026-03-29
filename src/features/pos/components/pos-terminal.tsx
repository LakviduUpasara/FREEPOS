"use client";

import { CustomerQuickAddDialog } from "@/features/customers/components/customer-quick-add-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { usePosStore } from "@/store/pos-store";
import type { ProductItem } from "@/types/product";
import { formatCurrency } from "@/lib/utils";
import { Minus, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type PosTerminalProps = {
  products: ProductItem[];
  customers: Array<{ _id: string; name: string; phone: string }>;
};

export function PosTerminal({ products, customers }: PosTerminalProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [paidAmount, setPaidAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const {
    items,
    customerId,
    paymentMethod,
    globalDiscount,
    setCustomerId,
    setPaymentMethod,
    setGlobalDiscount,
    addItem,
    updateItemQty,
    updateItemDiscount,
    removeItem,
    clear,
  } = usePosStore();

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products.slice(0, 20);
    return products.filter((item) => item.name.toLowerCase().includes(q) || item.partNumber.toLowerCase().includes(q) || item.barcode.toLowerCase().includes(q));
  }, [products, search]);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.unitPrice * item.quantity - item.discount, 0), [items]);
  const grandTotal = subtotal - globalDiscount;
  const balanceAmount = paidAmount - grandTotal;

  const onCompleteSale = async () => {
    if (!items.length) {
      toast.error("Cart is empty");
      return;
    }
    if (paidAmount < grandTotal) {
      toast.error("Paid amount is less than grand total");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customerId || undefined,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
          })),
          discount: globalDiscount,
          paymentMethod,
          paidAmount,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to complete sale");
      }

      toast.success(`Sale completed. Invoice ${data.sale.invoiceNo}`);
      clear();
      setPaidAmount(0);
      router.push(`/invoice/${data.sale._id}?print=true`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to complete sale");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-12">
      <Card className="xl:col-span-7">
        <CardHeader>
          <CardTitle>Fast Billing</CardTitle>
          <CardDescription>Search by product name, part number or barcode.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products (name / part number / barcode)"
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              autoFocus
            />
          </div>
          <div className="grid max-h-[520px] gap-2 overflow-y-auto pr-1 md:grid-cols-2">
            {filteredProducts.map((product) => (
              <button
                key={product._id}
                type="button"
                onClick={() =>
                  addItem({
                    productId: product._id,
                    name: product.name,
                    partNumber: product.partNumber,
                    unitPrice: product.sellPrice,
                    stockQty: product.stockQty,
                  })
                }
                className="rounded-lg border bg-card p-3 text-left transition hover:border-primary/40 hover:bg-primary/5"
              >
                <p className="text-sm font-medium">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.partNumber}</p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-primary">{formatCurrency(product.sellPrice)}</p>
                  <p className="text-xs text-muted-foreground">Stock {product.stockQty}</p>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="xl:col-span-5">
        <CardHeader>
          <CardTitle>Billing Summary</CardTitle>
          <CardDescription>Keyboard-friendly cart and checkout controls.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 md:grid-cols-2">
            <div className="space-y-1 md:col-span-2">
              <Label>Customer</Label>
              <Select
                options={customers.map((customer) => ({ label: `${customer.name} (${customer.phone})`, value: customer._id }))}
                placeholder="Walk-in customer"
                value={customerId || ""}
                onChange={(event) => setCustomerId(event.target.value || undefined)}
              />
            </div>
            <CustomerQuickAddDialog />
            <div className="space-y-1">
              <Label>Payment Method</Label>
              <Select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as "CASH" | "CARD" | "BANK_TRANSFER" | "MOBILE_PAYMENT")}
                options={[
                  { label: "Cash", value: "CASH" },
                  { label: "Card", value: "CARD" },
                  { label: "Bank Transfer", value: "BANK_TRANSFER" },
                  { label: "Mobile Payment", value: "MOBILE_PAYMENT" },
                ]}
              />
            </div>
          </div>

          <Separator />

          <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
            {items.length ? (
              items.map((item) => (
                <div key={item.productId} className="rounded-md border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.partNumber}</p>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => removeItem(item.productId)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Button size="icon" variant="outline" onClick={() => updateItemQty(item.productId, item.quantity - 1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <Input
                      className="h-8 w-16 text-center"
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) => updateItemQty(item.productId, Number(event.target.value))}
                    />
                    <Button size="icon" variant="outline" onClick={() => updateItemQty(item.productId, item.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Input
                      className="ml-auto h-8 w-24"
                      type="number"
                      value={item.discount}
                      onChange={(event) => updateItemDiscount(item.productId, Number(event.target.value))}
                      placeholder="Disc"
                    />
                  </div>
                  <p className="mt-2 text-right text-sm font-medium">{formatCurrency(item.quantity * item.unitPrice - item.discount)}</p>
                </div>
              ))
            ) : (
              <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">No items in cart.</p>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Discount</span>
              <Input type="number" value={globalDiscount} onChange={(event) => setGlobalDiscount(Number(event.target.value))} className="h-8 w-28 text-right" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Paid</span>
              <Input type="number" value={paidAmount} onChange={(event) => setPaidAmount(Number(event.target.value))} className="h-8 w-28 text-right" />
            </div>
            <div className="flex items-center justify-between text-base font-semibold">
              <span>Grand Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Balance</span>
              <span className={balanceAmount < 0 ? "text-destructive" : "text-emerald-600"}>{formatCurrency(balanceAmount)}</span>
            </div>
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <Button variant="outline" onClick={() => clear()}>
              Clear
            </Button>
            <Button onClick={onCompleteSale} disabled={submitting}>
              {submitting ? "Processing..." : "Complete Sale"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
