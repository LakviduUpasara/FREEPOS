"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { SettingInput } from "@/validations/setting.validation";
import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type React from "react";
import { toast } from "sonner";

type SettingsFormProps = {
  settings: SettingInput;
};

const PAYMENT_OPTIONS = [
  { label: "Cash", value: "CASH" },
  { label: "Card", value: "CARD" },
  { label: "Bank Transfer", value: "BANK_TRANSFER" },
  { label: "Mobile Payment", value: "MOBILE_PAYMENT" },
];

const PAPER_OPTIONS = [
  { label: "Thermal 58mm", value: "58mm" },
  { label: "Thermal 80mm", value: "80mm" },
  { label: "A4 Invoice", value: "A4" },
];

const CURRENCY_OPTIONS = [
  { label: "Sri Lankan Rupee (LKR)", value: "LKR" },
  { label: "US Dollar (USD)", value: "USD" },
  { label: "Euro (EUR)", value: "EUR" },
];

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<SettingInput>(settings);
  const [saving, setSaving] = useState(false);

  const updateField = <K extends keyof SettingInput>(key: K, value: SettingInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to save settings");
      }

      setForm(data.settings);
      toast.success("Settings saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="shop">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="shop">Shop</TabsTrigger>
          <TabsTrigger value="invoice">Invoice</TabsTrigger>
          <TabsTrigger value="pos">POS</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>

        <TabsContent value="shop" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Shop Details</CardTitle>
              <CardDescription>These details appear on invoices and receipt headers.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <Field label="Shop Name">
                <Input value={form.shopName} onChange={(event) => updateField("shopName", event.target.value)} />
              </Field>
              <Field label="Phone">
                <Input value={form.shopPhone || ""} onChange={(event) => updateField("shopPhone", event.target.value)} />
              </Field>
              <Field label="Address" className="lg:col-span-2">
                <Textarea value={form.shopAddress || ""} onChange={(event) => updateField("shopAddress", event.target.value)} />
              </Field>
              <Field label="Currency">
                <Select options={CURRENCY_OPTIONS} value={form.currency} onChange={(event) => updateField("currency", event.target.value)} />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoice" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Settings</CardTitle>
              <CardDescription>Control invoice numbering, tax, footer text, and print format.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <Field label="Invoice Prefix">
                <Input value={form.invoicePrefix} onChange={(event) => updateField("invoicePrefix", event.target.value.toUpperCase())} />
              </Field>
              <Field label="Tax Percentage">
                <Input type="number" min={0} max={100} value={form.taxPercentage} onChange={(event) => updateField("taxPercentage", Number(event.target.value))} />
              </Field>
              <Field label="Receipt Paper Size">
                <Select options={PAPER_OPTIONS} value={form.receiptPaperSize} onChange={(event) => updateField("receiptPaperSize", event.target.value)} />
              </Field>
              <Field label="Printer Name">
                <Input value={form.printerName || ""} onChange={(event) => updateField("printerName", event.target.value)} />
              </Field>
              <Field label="Invoice Footer" className="lg:col-span-2">
                <Textarea value={form.invoiceFooter || ""} onChange={(event) => updateField("invoiceFooter", event.target.value)} />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pos" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>POS Defaults</CardTitle>
              <CardDescription>Set billing defaults used by the cashier screen.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <Field label="Default Payment Method">
                <Select
                  options={PAYMENT_OPTIONS}
                  value={form.defaultPaymentMethod}
                  onChange={(event) => updateField("defaultPaymentMethod", event.target.value as SettingInput["defaultPaymentMethod"])}
                />
              </Field>
              <Field label="Low Stock Alert Qty">
                <Input
                  type="number"
                  min={0}
                  value={form.lowStockAlertQty}
                  onChange={(event) => updateField("lowStockAlertQty", Number(event.target.value))}
                />
              </Field>
              <Field label="Barcode Prefix">
                <Input value={form.barcodePrefix || ""} onChange={(event) => updateField("barcodePrefix", event.target.value)} />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>System Preferences</CardTitle>
              <CardDescription>Operational switches for stock handling and display behavior.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <ToggleRow
                label="Allow Negative Stock"
                checked={form.allowNegativeStock}
                onChange={(checked) => updateField("allowNegativeStock", checked)}
              />
              <ToggleRow label="Show Logo On Invoice" checked={form.showLogoOnInvoice} onChange={(checked) => updateField("showLogoOnInvoice", checked)} />
              <ToggleRow label="Dark Mode By Default" checked={form.darkModeDefault} onChange={(checked) => updateField("darkModeDefault", checked)} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={onSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={["space-y-2", className || ""].join(" ")}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center justify-between rounded-lg border bg-card px-4 py-3">
      <span className="font-medium">{label}</span>
      <input type="checkbox" className="h-5 w-5 accent-primary" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}
