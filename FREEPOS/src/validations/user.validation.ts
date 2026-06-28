import { USER_ROLES } from "@/types/auth";
import { z } from "zod";

export const userSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum([USER_ROLES.SUPER_ADMIN, USER_ROLES.CASHIER, USER_ROLES.INVENTORY_MANAGER]),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type UserInput = z.infer<typeof userSchema>;
