import { MOCK_SALES } from "@/constants/mock-data";
import { generateInvoiceNo } from "@/lib/utils";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { InventoryLogModel } from "@/models/InventoryLog";
import { ProductModel } from "@/models/Product";
import { SaleModel } from "@/models/Sale";
import type { AuthUser } from "@/types/auth";
import type { CreateSaleInput } from "@/validations/sale.validation";
import mongoose from "mongoose";

export async function getSales() {
  if (!isMongoConfigured) return MOCK_SALES;

  await connectToDatabase();
  const sales = await SaleModel.find()
    .populate("customerId", "name")
    .populate("cashierId", "fullName")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return sales.map((sale: any) => ({
    _id: String(sale._id),
    invoiceNo: sale.invoiceNo,
    customerName: sale.customerId?.name || "Walk-in Customer",
    cashierName: sale.cashierId?.fullName || "-",
    paymentMethod: sale.paymentMethod,
    grandTotal: sale.grandTotal,
    createdAt: sale.createdAt,
    items: sale.items,
    subtotal: sale.subtotal,
    discount: sale.discount,
    paidAmount: sale.paidAmount,
    balanceAmount: sale.balanceAmount,
  }));
}

export async function getSaleById(id: string) {
  if (!isMongoConfigured) {
    return MOCK_SALES.find((item) => item._id === id) || MOCK_SALES[0] || null;
  }

  await connectToDatabase();
  const sale = await SaleModel.findById(id).populate("customerId", "name phone address").populate("cashierId", "fullName").lean();
  if (!sale) return null;

  return {
    ...sale,
    _id: String(sale._id),
    customer: sale.customerId,
    cashier: sale.cashierId,
  };
}

export async function createSale(payload: CreateSaleInput, user: AuthUser) {
  if (!isMongoConfigured) {
    const subtotal = payload.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const grandTotal = subtotal - payload.discount;
    return {
      _id: `mock-sale-${Date.now()}`,
      invoiceNo: generateInvoiceNo(MOCK_SALES.length + 1),
      customerId: payload.customerId || null,
      items: payload.items,
      subtotal,
      discount: payload.discount,
      grandTotal,
      paymentMethod: payload.paymentMethod,
      paidAmount: payload.paidAmount,
      balanceAmount: payload.paidAmount - grandTotal,
      cashierId: user.id,
      createdAt: new Date().toISOString(),
    };
  }

  await connectToDatabase();
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const todayCount = await SaleModel.countDocuments(
      {
        createdAt: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      },
      { session }
    );

    const invoiceNo = generateInvoiceNo(todayCount + 1, new Date());

    let subtotal = 0;
    const normalizedItems: {
      productId: string;
      name: string;
      partNumber: string;
      quantity: number;
      unitPrice: number;
      discount: number;
      lineTotal: number;
    }[] = [];

    for (const item of payload.items) {
      const product = await ProductModel.findById(item.productId).session(session);

      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (product.stockQty < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      const lineDiscount = item.discount || 0;
      const lineTotal = item.quantity * item.unitPrice - lineDiscount;
      subtotal += item.quantity * item.unitPrice;

      normalizedItems.push({
        productId: String(product._id),
        name: product.name,
        partNumber: product.partNumber,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discount: lineDiscount,
        lineTotal,
      });

      product.stockQty -= item.quantity;
      await product.save({ session });

      await InventoryLogModel.create(
        [
          {
            productId: product._id,
            type: "OUT",
            quantity: item.quantity,
            note: `Sold via invoice ${invoiceNo}`,
            referenceId: invoiceNo,
            createdBy: user.id,
          },
        ],
        { session }
      );
    }

    const grandTotal = subtotal - payload.discount;
    const balanceAmount = payload.paidAmount - grandTotal;

    const created = await SaleModel.create(
      [
        {
          invoiceNo,
          customerId: payload.customerId || null,
          items: normalizedItems,
          subtotal,
          discount: payload.discount,
          grandTotal,
          paymentMethod: payload.paymentMethod,
          paidAmount: payload.paidAmount,
          balanceAmount,
          cashierId: user.id,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return created[0].toObject();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
