import { USER_ROLES, USER_STATUS } from "@/types/auth";
import { Schema, model, models } from "mongoose";

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: Object.values(USER_ROLES), default: USER_ROLES.CASHIER, required: true },
    status: { type: String, enum: Object.values(USER_STATUS), default: USER_STATUS.ACTIVE, required: true },
  },
  { timestamps: true }
);

export const UserModel = models.User || model("User", userSchema);
