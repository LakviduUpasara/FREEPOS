export type ProductStatus = "ACTIVE" | "INACTIVE";

export type ProductItem = {
  _id: string;
  name: string;
  partNumber: string;
  barcode: string;
  categoryId: string;
  categoryName?: string;
  brandId: string;
  brandName?: string;
  vehicleCompatibility: string[];
  buyPrice: number;
  sellPrice: number;
  stockQty: number;
  minStockLevel: number;
  supplierId: string;
  supplierName?: string;
  status: ProductStatus;
  createdAt: string;
};

export type SaleLineItemInput = {
  productId: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
};

export type PurchaseLineItemInput = {
  productId: string;
  quantity: number;
  buyPrice: number;
};
