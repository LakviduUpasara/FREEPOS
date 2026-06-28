import { MOCK_DASHBOARD_SUMMARY, MOCK_PRODUCTS, MOCK_SALES, MOCK_SUPPLIERS } from "@/constants/mock-data";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { PurchaseModel } from "@/models/Purchase";
import { SaleModel } from "@/models/Sale";
import { SupplierModel } from "@/models/Supplier";
import type { AuthUser } from "@/types/auth";
import { startOfDay } from "date-fns";

export async function getDashboardSummary(user: AuthUser) {
  if (!isMongoConfigured) {
    if (user.role === "CASHIER") {
      return {
        todaySales: MOCK_DASHBOARD_SUMMARY.todaySales,
        recentInvoices: MOCK_SALES.slice(0, 5),
      };
    }

    if (user.role === "INVENTORY_MANAGER") {
      return {
        totalProducts: MOCK_PRODUCTS.length,
        lowStockItems: MOCK_PRODUCTS.filter((p) => p.stockQty <= p.minStockLevel),
        supplierCount: MOCK_SUPPLIERS.length,
        monthlyPurchase: MOCK_DASHBOARD_SUMMARY.monthlyPurchase,
      };
    }

    return MOCK_DASHBOARD_SUMMARY;
  }

  await connectToDatabase();

  if (user.role === "CASHIER") {
    const today = startOfDay(new Date());
    const todaySalesAgg = await SaleModel.aggregate([
      {
        $match: {
          cashierId: user.id,
          createdAt: { $gte: today },
        },
      },
      { $group: { _id: null, total: { $sum: "$grandTotal" } } },
    ]);

    const recentInvoices = await SaleModel.find({ cashierId: user.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return {
      todaySales: todaySalesAgg[0]?.total || 0,
      recentInvoices,
    };
  }

  if (user.role === "INVENTORY_MANAGER") {
    const totalProducts = await ProductModel.countDocuments();
    const lowStockItems = await ProductModel.find({
      $expr: { $lte: ["$stockQty", "$minStockLevel"] },
    })
      .sort({ stockQty: 1 })
      .lean();
    const supplierCount = await SupplierModel.countDocuments();

    const monthlyPurchaseAgg = await PurchaseModel.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    return {
      totalProducts,
      lowStockItems,
      supplierCount,
      monthlyPurchase: monthlyPurchaseAgg[0]?.total || 0,
    };
  }

  const [salesAgg, totalProducts, lowStockItems, totalCustomers, totalSuppliers, recentSales] = await Promise.all([
    SaleModel.aggregate([{ $group: { _id: null, total: { $sum: "$grandTotal" } } }]),
    ProductModel.countDocuments(),
    ProductModel.find({ $expr: { $lte: ["$stockQty", "$minStockLevel"] } }).lean(),
    (await import("@/models/Customer")).CustomerModel.countDocuments(),
    SupplierModel.countDocuments(),
    SaleModel.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  return {
    totalSales: salesAgg[0]?.total || 0,
    totalProducts,
    lowStockItems: lowStockItems.length,
    totalCustomers,
    totalSuppliers,
    dailySalesSummary: recentSales.map((sale) => ({
      label: new Date(sale.createdAt).toLocaleDateString(),
      amount: sale.grandTotal,
    })),
    recentSales,
    inventoryAlerts: lowStockItems,
  };
}
