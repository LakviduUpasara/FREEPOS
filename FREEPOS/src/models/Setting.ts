import { Schema, model, models } from "mongoose";

const settingSchema = new Schema(
  {
    shopName: { type: String, default: "Spare Parts POS System" },
    shopAddress: { type: String, default: "" },
    shopPhone: { type: String, default: "" },
    invoicePrefix: { type: String, default: "INV" },
    invoiceFooter: { type: String, default: "Thank you for your purchase." },
    taxPercentage: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    darkModeDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SettingModel = models.Setting || model("Setting", settingSchema);
