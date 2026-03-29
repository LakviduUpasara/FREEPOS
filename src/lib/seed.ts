import { MOCK_BRANDS, MOCK_CATEGORIES, MOCK_CUSTOMERS, MOCK_PRODUCTS, MOCK_SUPPLIERS, MOCK_USERS } from "@/constants/mock-data";
import { connectToDatabase } from "@/lib/db";
import { BrandModel, CategoryModel, CustomerModel, InventoryLogModel, ProductModel, PurchaseModel, SaleModel, SettingModel, SupplierModel, UserModel } from "@/models";
import { hashPassword } from "@/services/auth.service";

export async function seedDatabase() {
  await connectToDatabase();

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }

  await Promise.all([
    UserModel.deleteMany({}),
    ProductModel.deleteMany({}),
    CategoryModel.deleteMany({}),
    BrandModel.deleteMany({}),
    CustomerModel.deleteMany({}),
    SupplierModel.deleteMany({}),
    PurchaseModel.deleteMany({}),
    SaleModel.deleteMany({}),
    InventoryLogModel.deleteMany({}),
    SettingModel.deleteMany({}),
  ]);

  const categories = await CategoryModel.insertMany(
    MOCK_CATEGORIES.map((cat) => ({
      name: cat.name,
      status: cat.status,
      description: "",
    }))
  );
  const categoryMap = new Map(categories.map((c) => [c.name, c._id]));

  const brands = await BrandModel.insertMany(
    MOCK_BRANDS.map((brand) => ({
      name: brand.name,
      country: brand.country,
      status: brand.status,
    }))
  );
  const brandMap = new Map(brands.map((b) => [b.name, b._id]));

  const suppliers = await SupplierModel.insertMany(
    MOCK_SUPPLIERS.map((supplier) => ({
      name: supplier.name,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      status: supplier.status,
    }))
  );
  const supplierMap = new Map(suppliers.map((s) => [s.name, s._id]));

  await CustomerModel.insertMany(MOCK_CUSTOMERS);

  const usersToCreate = [];
  for (const user of MOCK_USERS) {
    usersToCreate.push({
      fullName: user.fullName,
      email: user.email,
      password: await hashPassword(user.password),
      role: user.role,
      status: user.status,
    });
  }
  await UserModel.insertMany(usersToCreate);

  await ProductModel.insertMany(
    MOCK_PRODUCTS.map((product) => ({
      name: product.name,
      partNumber: product.partNumber,
      barcode: product.barcode,
      categoryId: categoryMap.get(product.categoryName || "") || categories[0]._id,
      brandId: brandMap.get(product.brandName || "") || brands[0]._id,
      vehicleCompatibility: product.vehicleCompatibility,
      buyPrice: product.buyPrice,
      sellPrice: product.sellPrice,
      stockQty: product.stockQty,
      minStockLevel: product.minStockLevel,
      supplierId: supplierMap.get(product.supplierName || "") || suppliers[0]._id,
      status: product.status,
    }))
  );

  await SettingModel.create({
    shopName: "Spare Parts POS System",
    shopAddress: "No. 28, Main Street, Colombo",
    shopPhone: "+94 11 222 3344",
    invoicePrefix: "INV",
    invoiceFooter: "Thank you for choosing our spare parts shop.",
    taxPercentage: 0,
    currency: "USD",
  });

  return {
    message: "Database seeded successfully",
    credentials: MOCK_USERS.map(({ fullName, email, role, password }) => ({ fullName, email, role, password })),
  };
}
