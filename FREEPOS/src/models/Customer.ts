import { Schema, model, models } from "mongoose";

const customerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, default: "" },
    vehicleInfo: { type: String, default: "" },
  },
  { timestamps: true }
);

export const CustomerModel = models.Customer || model("Customer", customerSchema);
