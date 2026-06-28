import { Schema, model, models } from "mongoose";

const inventoryLogSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    type: { type: String, enum: ["IN", "OUT", "ADJUSTMENT"], required: true },
    quantity: { type: Number, required: true },
    note: { type: String, default: "" },
    referenceId: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const InventoryLogModel = models.InventoryLog || model("InventoryLog", inventoryLogSchema);
