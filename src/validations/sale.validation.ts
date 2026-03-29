import { PAYMENT_METHODS } from "@/constants/payment-methods";
import { z } from "zod";

const saleItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
  unitPrice: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).default(0),
});

export const createSaleSchema = z.object({
  customerId: z.string().optional(),
  items: z.array(saleItemSchema).min(1, "At least one item is required"),
  discount: z.coerce.number().min(0).default(0),
  paymentMethod: z.enum(PAYMENT_METHODS),
  paidAmount: z.coerce.number().min(0),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
