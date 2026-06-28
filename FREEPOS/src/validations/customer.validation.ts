import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(2, "Customer name is required"),
  phone: z.string().min(8, "Phone number is required"),
  address: z.string().optional(),
  vehicleInfo: z.string().optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;
