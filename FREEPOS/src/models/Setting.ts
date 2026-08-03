import { Schema, model, models } from "mongoose";

const settingSchema = new Schema(
  {
    shopName: { type: String, default: "Spare Parts POS System" },
    shopAddress: { type: String, default: "" },
    shopPhone: { type: String, default: "" },
    invoicePrefix: { type: String, default: "INV" },
    invoiceFooter: { type: String, default: "Thank you for your purchase." },
    taxPercentage: { type: Number, default: 0 },
    currency: { type: String, default: "LKR" },
    lowStockAlertQty: { type: Number, default: 10 },
    receiptPaperSize: { type: String, default: "80mm" },
    printerName: { type: String, default: "" },
    barcodePrefix: { type: String, default: "" },
    defaultPaymentMethod: { type: String, default: "CASH" },
    allowNegativeStock: { type: Boolean, default: false },
    showLogoOnInvoice: { type: Boolean, default: true },
    darkModeDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SettingModel = models.Setting || model("Setting", settingSchema);
