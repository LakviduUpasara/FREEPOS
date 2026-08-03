import { MOCK_BRANDS, MOCK_CATEGORIES, MOCK_CUSTOMERS, MOCK_SUPPLIERS } from "@/constants/mock-data";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { BrandModel } from "@/models/Brand";
import { CategoryModel } from "@/models/Category";
import { CustomerModel } from "@/models/Customer";
import { SupplierModel } from "@/models/Supplier";
import type { CustomerInput } from "@/validations/customer.validation";
import type { SupplierInput } from "@/validations/supplier.validation";

export async function getCategories() {
  if (!isMongoConfigured) return MOCK_CATEGORIES;
  await connectToDatabase();
  return CategoryModel.find().sort({ name: 1 }).lean();
}

export async function getBrands() {
  if (!isMongoConfigured) return MOCK_BRANDS;
  await connectToDatabase();
  return BrandModel.find().sort({ name: 1 }).lean();
}

export async function getCustomers() {
  if (!isMongoConfigured) return MOCK_CUSTOMERS;
  await connectToDatabase();
  return CustomerModel.find().sort({ createdAt: -1 }).lean();
}

export async function getSuppliers() {
  if (!isMongoConfigured) return MOCK_SUPPLIERS;
  await connectToDatabase();
  return SupplierModel.find().sort({ name: 1 }).lean();
}

export async function createCustomer(payload: CustomerInput) {
  if (!isMongoConfigured) {
    return {
      _id: `mock-customer-${Date.now()}`,
      ...payload,
    };
  }

  await connectToDatabase();
  const customer = await CustomerModel.create(payload);
  return customer.toObject();
}

export async function createSupplier(payload: SupplierInput) {
  if (!isMongoConfigured) {
    return {
      _id: `mock-supplier-${Date.now()}`,
      ...payload,
    };
  }

  await connectToDatabase();
  const supplier = await SupplierModel.create(payload);
  return supplier.toObject();
}

export async function updateCustomer(id: string, payload: CustomerInput) {
  if (!isMongoConfigured) return { _id: id, ...payload };

  await connectToDatabase();
  return CustomerModel.findByIdAndUpdate(id, payload, { new: true }).lean();
}

export async function deleteCustomer(id: string) {
  if (!isMongoConfigured) return;

  await connectToDatabase();
  await CustomerModel.findByIdAndDelete(id);
}

export async function updateSupplier(id: string, payload: SupplierInput) {
  if (!isMongoConfigured) return { _id: id, ...payload };

  await connectToDatabase();
  return SupplierModel.findByIdAndUpdate(id, payload, { new: true }).lean();
}

export async function deleteSupplier(id: string) {
  if (!isMongoConfigured) return;

  await connectToDatabase();
  await SupplierModel.findByIdAndDelete(id);
}
