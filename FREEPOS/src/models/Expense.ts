import { Schema, model, models } from "mongoose";

const expenseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, default: "General" },
    note: { type: String, default: "" },
    date: { type: Date, default: Date.now },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const ExpenseModel = models.Expense || model("Expense", expenseSchema);
