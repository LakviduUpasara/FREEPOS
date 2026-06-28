import { MOCK_PRODUCTS } from "@/constants/mock-data";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { PurchaseModel } from "@/models/Purchase";
import { SaleModel } from "@/models/Sale";

export async function getReportSummary() {
  if (!isMongoConfigured) {
    const topSelling = [
      { name: "Front Brake Pad Set", qty: 42, revenue: 312900 },
      { name: "Oil Filter", qty: 86, revenue: 189200 },
      { name: "Engine Mount Rear", qty: 25, revenue: 122500 },
    ];
    return {
      dailySales: 14050,
      monthlySales: 786450,
      lowStock: MOCK_PRODUCTS.filter((p) => p.stockQty <= p.minStockLevel),
      topSelling,
      purchaseSummary: 502300,
      inventoryValue: MOCK_PRODUCTS.reduce((sum, p) => sum + p.stockQty * p.buyPrice, 0),
    };
  }

  await connectToDatabase();
  const today = new Date();
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [dailySalesAgg, monthlySalesAgg, lowStock, purchaseAgg, inventoryValueAgg, topSellingAgg] = await Promise.all([
    SaleModel.aggregate([{ $match: { createdAt: { $gte: dayStart } } }, { $group: { _id: null, total: { $sum: "$grandTotal" } } }]),
    SaleModel.aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$grandTotal" } } }]),
    ProductModel.find({ $expr: { $lte: ["$stockQty", "$minStockLevel"] } }).lean(),
    PurchaseModel.aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$totalAmount" } } }]),
    ProductModel.aggregate([{ $project: { value: { $multiply: ["$stockQty", "$buyPrice"] } } }, { $group: { _id: null, total: { $sum: "$value" } } }]),
    SaleModel.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          name: { $first: "$items.name" },
          qty: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.lineTotal" },
        },
      },
      { $sort: { qty: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return {
    dailySales: dailySalesAgg[0]?.total || 0,
    monthlySales: monthlySalesAgg[0]?.total || 0,
    lowStock,
    topSelling: topSellingAgg,
    purchaseSummary: purchaseAgg[0]?.total || 0,
    inventoryValue: inventoryValueAgg[0]?.total || 0,
  };
}
