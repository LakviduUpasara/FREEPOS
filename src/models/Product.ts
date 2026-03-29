import { Schema, model, models } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    partNumber: { type: String, required: true, unique: true, trim: true, index: true },
    barcode: { type: String, required: true, unique: true, trim: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    brandId: { type: Schema.Types.ObjectId, ref: "Brand", required: true },
    vehicleCompatibility: [{ type: String, required: true }],
    buyPrice: { type: Number, required: true, min: 0 },
    sellPrice: { type: Number, required: true, min: 0 },
    stockQty: { type: Number, required: true, min: 0, default: 0 },
    minStockLevel: { type: Number, required: true, min: 0, default: 0 },
    supplierId: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", partNumber: "text", barcode: "text" });

export const ProductModel = models.Product || model("Product", productSchema);
