import { Schema, model, models } from "mongoose";

const brandSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    country: { type: String, default: "" },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
  },
  { timestamps: true }
);

export const BrandModel = models.Brand || model("Brand", brandSchema);
