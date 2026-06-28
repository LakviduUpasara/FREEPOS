import { MOCK_PRODUCTS } from "@/constants/mock-data";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import type { ProductInput } from "@/validations/product.validation";

export async function getProducts(search?: string) {
  if (!isMongoConfigured) {
    if (!search) return MOCK_PRODUCTS;
    const q = search.toLowerCase();
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.partNumber.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
    );
  }

  await connectToDatabase();
  const filter = search
    ? {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { partNumber: { $regex: search, $options: "i" } },
          { barcode: { $regex: search, $options: "i" } },
        ],
      }
    : {};

  const products = await ProductModel.find(filter)
    .populate("categoryId", "name")
    .populate("brandId", "name")
    .populate("supplierId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return products.map((item: any) => ({
    ...item,
    _id: String(item._id),
    categoryName: item.categoryId?.name || "-",
    brandName: item.brandId?.name || "-",
    supplierName: item.supplierId?.name || "-",
    categoryId: String(item.categoryId?._id || item.categoryId),
    brandId: String(item.brandId?._id || item.brandId),
    supplierId: String(item.supplierId?._id || item.supplierId),
  }));
}

export async function getProductById(id: string) {
  if (!isMongoConfigured) {
    return MOCK_PRODUCTS.find((p) => p._id === id) || null;
  }

  await connectToDatabase();
  return ProductModel.findById(id).lean();
}

export async function createProduct(payload: ProductInput) {
  if (!isMongoConfigured) {
    return {
      _id: `mock-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  await connectToDatabase();
  const doc = await ProductModel.create(payload);
  return doc.toObject();
}

export async function updateProduct(id: string, payload: Partial<ProductInput>) {
  if (!isMongoConfigured) {
    const item = MOCK_PRODUCTS.find((p) => p._id === id);
    if (!item) return null;
    return { ...item, ...payload };
  }

  await connectToDatabase();
  return ProductModel.findByIdAndUpdate(id, payload, { new: true }).lean();
}

export async function deleteProduct(id: string) {
  if (!isMongoConfigured) {
    return { deleted: true };
  }

  await connectToDatabase();
  await ProductModel.findByIdAndDelete(id);
  return { deleted: true };
}
