import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { InventoryLogModel } from "@/models/InventoryLog";
import { ProductModel } from "@/models/Product";
import { PurchaseModel } from "@/models/Purchase";
import type { AuthUser } from "@/types/auth";
import type { CreatePurchaseInput } from "@/validations/purchase.validation";
import mongoose from "mongoose";

export async function getPurchases() {
  if (!isMongoConfigured) {
    return [
      {
        _id: "mock-purchase-001",
        supplierName: "AutoHub Wholesale",
        totalAmount: 42500,
        itemCount: 6,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  await connectToDatabase();
  const purchases = await PurchaseModel.find()
    .populate("supplierId", "name")
    .populate("createdBy", "fullName")
    .sort({ createdAt: -1 })
    .lean();

  return purchases.map((purchase: any) => ({
    _id: String(purchase._id),
    supplierName: purchase.supplierId?.name || "-",
    totalAmount: purchase.totalAmount,
    itemCount: purchase.items.length,
    createdBy: purchase.createdBy?.fullName || "-",
    createdAt: purchase.createdAt,
  }));
}

export async function createPurchase(payload: CreatePurchaseInput, user: AuthUser) {
  if (!isMongoConfigured) {
    const totalAmount = payload.items.reduce((sum, item) => sum + item.quantity * item.buyPrice, 0);
    return {
      _id: `mock-purchase-${Date.now()}`,
      ...payload,
      totalAmount,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };
  }

  await connectToDatabase();
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const items = [];
    let totalAmount = 0;

    for (const row of payload.items) {
      const product = await ProductModel.findById(row.productId).session(session);
      if (!product) {
        throw new Error(`Product not found: ${row.productId}`);
      }

      const lineTotal = row.quantity * row.buyPrice;
      totalAmount += lineTotal;

      product.stockQty += row.quantity;
      await product.save({ session });

      items.push({
        productId: product._id,
        quantity: row.quantity,
        buyPrice: row.buyPrice,
        lineTotal,
      });
    }

    const purchase = await PurchaseModel.create(
      [
        {
          supplierId: payload.supplierId,
          items,
          totalAmount,
          note: payload.note || "",
          createdBy: user.id,
        },
      ],
      { session }
    );

    const purchaseId = String(purchase[0]._id);
    await InventoryLogModel.create(
      items.map((item) => ({
        productId: item.productId,
        type: "IN",
        quantity: item.quantity,
        note: "Stock added via GRN",
        referenceId: purchaseId,
        createdBy: user.id,
      })),
      { session }
    );

    await session.commitTransaction();
    return purchase[0].toObject();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
