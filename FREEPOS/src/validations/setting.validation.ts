import { z } from "zod";

export const settingSchema = z.object({
  shopName: z.string().min(2, "Shop name is required"),
  shopAddress: z.string().optional(),
  shopPhone: z.string().optional(),
  invoicePrefix: z.string().min(1, "Invoice prefix is required"),
  invoiceFooter: z.string().optional(),
  taxPercentage: z.coerce.number().min(0).max(100).default(0),
  currency: z.string().min(1).default("LKR"),
  lowStockAlertQty: z.coerce.number().min(0).default(10),
  receiptPaperSize: z.string().min(1).default("80mm"),
  printerName: z.string().optional(),
  barcodePrefix: z.string().optional(),
  defaultPaymentMethod: z.enum(["CASH", "CARD", "BANK_TRANSFER", "MOBILE_PAYMENT"]).default("CASH"),
  allowNegativeStock: z.coerce.boolean().default(false),
  showLogoOnInvoice: z.coerce.boolean().default(true),
  darkModeDefault: z.coerce.boolean().default(false),
});

export type SettingInput = z.infer<typeof settingSchema>;
