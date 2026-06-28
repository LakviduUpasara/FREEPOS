"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type GrnFormProps = {
  suppliers: Array<{ _id: string; name: string }>;
  products: Array<{ _id: string; name: string; partNumber: string; buyPrice: number }>;
};

type Row = {
  productId: string;
  quantity: number;
  buyPrice: number;
};

export function GrnForm({ suppliers, products }: GrnFormProps) {
  const router = useRouter();
  const [supplierId, setSupplierId] = useState("");
  const [rows, setRows] = useState<Row[]>([{ productId: "", quantity: 1, buyPrice: 0 }]);
  const [loading, setLoading] = useState(false);

  const totalAmount = rows.reduce((sum, row) => sum + row.quantity * row.buyPrice, 0);

  const updateRow = (index: number, patch: Partial<Row>) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const addRow = () => setRows((current) => [...current, { productId: "", quantity: 1, buyPrice: 0 }]);
  const removeRow = (index: number) => setRows((current) => current.filter((_, i) => i !== index));

  const submit = async () => {
    if (!supplierId) {
      toast.error("Supplier is required");
      return;
    }
    const normalizedItems = rows.filter((row) => row.productId && row.quantity > 0 && row.buyPrice > 0);
    if (!normalizedItems.length) {
      toast.error("Add at least one valid item");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId,
          items: normalizedItems,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit GRN");
      }
      toast.success("GRN submitted and stock updated");
      setRows([{ productId: "", quantity: 1, buyPrice: 0 }]);
      setSupplierId("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to submit GRN");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Purchase / GRN</CardTitle>
        <CardDescription>Add multiple items and auto-increase inventory on submit.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <Label>Supplier</Label>
          <Select options={suppliers.map((s) => ({ label: s.name, value: s._id }))} value={supplierId} onChange={(event) => setSupplierId(event.target.value)} placeholder="Select supplier" />
        </div>
        <div className="space-y-3">
          {rows.map((row, index) => {
            const selectedProduct = products.find((item) => item._id === row.productId);
            return (
              <div key={`${index}-${row.productId}`} className="grid gap-2 rounded-md border p-3 md:grid-cols-12">
                <div className="md:col-span-5">
                  <Select
                    options={products.map((p) => ({ label: `${p.name} (${p.partNumber})`, value: p._id }))}
                    value={row.productId}
                    onChange={(event) => {
                      const product = products.find((item) => item._id === event.target.value);
                      updateRow(index, {
                        productId: event.target.value,
                        buyPrice: product?.buyPrice || 0,
                      });
                    }}
                    placeholder="Select part"
                  />
                </div>
                <div className="md:col-span-2">
                  <Input type="number" min={1} value={row.quantity} onChange={(event) => updateRow(index, { quantity: Number(event.target.value) })} />
                </div>
                <div className="md:col-span-2">
                  <Input type="number" min={0} step="0.01" value={row.buyPrice} onChange={(event) => updateRow(index, { buyPrice: Number(event.target.value) })} />
                </div>
                <div className="md:col-span-2 flex items-center font-medium">{formatCurrency(row.quantity * row.buyPrice)}</div>
                <div className="md:col-span-1 flex items-center justify-end">
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeRow(index)} disabled={rows.length === 1}>
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>
                {selectedProduct ? <p className="md:col-span-12 text-xs text-muted-foreground">Default buy price from product master: {formatCurrency(selectedProduct.buyPrice)}</p> : null}
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between">
          <Button type="button" variant="outline" onClick={addRow}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total Purchase</p>
            <p className="text-lg font-semibold">{formatCurrency(totalAmount)}</p>
          </div>
        </div>
        <Button onClick={submit} disabled={loading} className="w-full">
          {loading ? "Submitting..." : "Submit GRN"}
        </Button>
      </CardContent>
    </Card>
  );
}
