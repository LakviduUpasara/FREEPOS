import { z } from "zod";

const purchaseItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
  buyPrice: z.coerce.number().min(0),
});

export const createPurchaseSchema = z.object({
  supplierId: z.string().min(1),
  items: z.array(purchaseItemSchema).min(1),
  note: z.string().optional(),
});

export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
