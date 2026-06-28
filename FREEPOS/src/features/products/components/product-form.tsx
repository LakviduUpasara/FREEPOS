"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { productSchema, type ProductInput } from "@/validations/product.validation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type ProductFormProps = {
  mode: "create" | "edit";
  initialData?: Partial<ProductInput> & { _id?: string };
  categories: Array<{ _id: string; name: string }>;
  brands: Array<{ _id: string; name: string }>;
  suppliers: Array<{ _id: string; name: string }>;
};

export function ProductForm({ mode, initialData, categories, brands, suppliers }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const defaultValues = useMemo(
    () => ({
      name: initialData?.name || "",
      partNumber: initialData?.partNumber || "",
      barcode: initialData?.barcode || "",
      categoryId: initialData?.categoryId || "",
      brandId: initialData?.brandId || "",
      vehicleCompatibility: initialData?.vehicleCompatibility || [],
      buyPrice: initialData?.buyPrice || 0,
      sellPrice: initialData?.sellPrice || 0,
      stockQty: initialData?.stockQty || 0,
      minStockLevel: initialData?.minStockLevel || 0,
      supplierId: initialData?.supplierId || "",
      status: (initialData?.status as "ACTIVE" | "INACTIVE") || "ACTIVE",
    }),
    [initialData]
  );

  const [vehicleText, setVehicleText] = useState(defaultValues.vehicleCompatibility.join(", "));

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues,
  });

  const submit = form.handleSubmit(async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        vehicleCompatibility: vehicleText
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
      };

      const response = await fetch(mode === "create" ? "/api/products" : `/api/products/${initialData?._id}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to save product");
      }
      toast.success(`Product ${mode === "create" ? "created" : "updated"} successfully`);
      router.push("/products");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-6 md:grid-cols-2">
      <div className="space-y-1">
        <Label>Name</Label>
        <Input {...form.register("name")} />
        {form.formState.errors.name ? <p className="text-xs text-destructive">{form.formState.errors.name.message}</p> : null}
      </div>
      <div className="space-y-1">
        <Label>Part Number</Label>
        <Input {...form.register("partNumber")} />
        {form.formState.errors.partNumber ? <p className="text-xs text-destructive">{form.formState.errors.partNumber.message}</p> : null}
      </div>
      <div className="space-y-1">
        <Label>Barcode</Label>
        <Input {...form.register("barcode")} />
      </div>
      <div className="space-y-1">
        <Label>Category</Label>
        <Select
          options={categories.map((c) => ({ label: c.name, value: c._id }))}
          value={form.watch("categoryId")}
          onChange={(event) => form.setValue("categoryId", event.target.value, { shouldValidate: true })}
          placeholder="Select category"
        />
      </div>
      <div className="space-y-1">
        <Label>Brand</Label>
        <Select
          options={brands.map((b) => ({ label: b.name, value: b._id }))}
          value={form.watch("brandId")}
          onChange={(event) => form.setValue("brandId", event.target.value, { shouldValidate: true })}
          placeholder="Select brand"
        />
      </div>
      <div className="space-y-1">
        <Label>Supplier</Label>
        <Select
          options={suppliers.map((s) => ({ label: s.name, value: s._id }))}
          value={form.watch("supplierId")}
          onChange={(event) => form.setValue("supplierId", event.target.value, { shouldValidate: true })}
          placeholder="Select supplier"
        />
      </div>
      <div className="space-y-1 md:col-span-2">
        <Label>Vehicle Compatibility</Label>
        <Input
          value={vehicleText}
          onChange={(event) => setVehicleText(event.target.value)}
          placeholder="Toyota Axio, Honda Fit GP5, Nissan Sunny FB15"
        />
      </div>
      <div className="space-y-1">
        <Label>Buying Price</Label>
        <Input type="number" step="0.01" {...form.register("buyPrice", { valueAsNumber: true })} />
      </div>
      <div className="space-y-1">
        <Label>Selling Price</Label>
        <Input type="number" step="0.01" {...form.register("sellPrice", { valueAsNumber: true })} />
      </div>
      <div className="space-y-1">
        <Label>Stock Quantity</Label>
        <Input type="number" {...form.register("stockQty", { valueAsNumber: true })} />
      </div>
      <div className="space-y-1">
        <Label>Minimum Stock Level</Label>
        <Input type="number" {...form.register("minStockLevel", { valueAsNumber: true })} />
      </div>
      <div className="space-y-1">
        <Label>Status</Label>
        <Select
          options={[
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
          ]}
          value={form.watch("status")}
          onChange={(event) => form.setValue("status", event.target.value as "ACTIVE" | "INACTIVE", { shouldValidate: true })}
        />
      </div>
      <div className="md:col-span-2 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : mode === "create" ? "Create Product" : "Update Product"}
        </Button>
      </div>
    </form>
  );
}
