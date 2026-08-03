import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { SettingModel } from "@/models/Setting";
import type { SettingInput } from "@/validations/setting.validation";

export const DEFAULT_SETTINGS: SettingInput = {
  shopName: "Spare Parts POS System",
  shopAddress: "No. 28, Main Street, Colombo",
  shopPhone: "+94 11 222 3344",
  invoicePrefix: "INV",
  invoiceFooter: "Thank you for choosing our spare parts shop.",
  taxPercentage: 0,
  currency: "LKR",
  lowStockAlertQty: 10,
  receiptPaperSize: "80mm",
  printerName: "",
  barcodePrefix: "",
  defaultPaymentMethod: "CASH",
  allowNegativeStock: false,
  showLogoOnInvoice: true,
  darkModeDefault: false,
};

export async function getSettings(): Promise<SettingInput> {
  if (!isMongoConfigured) {
    return DEFAULT_SETTINGS;
  }

  await connectToDatabase();
  const settings = await SettingModel.findOne().lean<Partial<SettingInput>>();
  return { ...DEFAULT_SETTINGS, ...settings };
}

export async function updateSettings(payload: SettingInput): Promise<SettingInput> {
  if (!isMongoConfigured) {
    return payload;
  }

  await connectToDatabase();
  const settings = await SettingModel.findOneAndUpdate({}, payload, { new: true, upsert: true, setDefaultsOnInsert: true }).lean<Partial<SettingInput>>();
  return { ...DEFAULT_SETTINGS, ...settings };
}
