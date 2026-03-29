import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  partNumber: z.string().min(2, "Part number is required"),
  barcode: z.string().min(4, "Barcode is required"),
  categoryId: z.string().min(1, "Category is required"),
  brandId: z.string().min(1, "Brand is required"),
  vehicleCompatibility: z.array(z.string().min(1)).min(1, "At least one vehicle compatibility value is required"),
  buyPrice: z.number().min(0),
  sellPrice: z.number().min(0),
  stockQty: z.number().int().min(0),
  minStockLevel: z.number().int().min(0),
  supplierId: z.string().min(1, "Supplier is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type ProductInput = z.infer<typeof productSchema>;
