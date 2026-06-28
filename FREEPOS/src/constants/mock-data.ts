import { USER_ROLES, USER_STATUS, type AuthUser } from "@/types/auth";
import type { ProductItem } from "@/types/product";

export const MOCK_USERS: (AuthUser & { password: string })[] = [
  {
    id: "usr-super-admin",
    fullName: "Ahamed Rizwan",
    email: "admin@sparepartspos.com",
    password: "Admin@123",
    role: USER_ROLES.SUPER_ADMIN,
    status: USER_STATUS.ACTIVE,
  },
  {
    id: "usr-cashier-01",
    fullName: "Kasun Perera",
    email: "cashier@sparepartspos.com",
    password: "Cashier@123",
    role: USER_ROLES.CASHIER,
    status: USER_STATUS.ACTIVE,
  },
  {
    id: "usr-inv-01",
    fullName: "Nadeesha Silva",
    email: "inventory@sparepartspos.com",
    password: "Inventory@123",
    role: USER_ROLES.INVENTORY_MANAGER,
    status: USER_STATUS.ACTIVE,
  },
];

export const MOCK_CATEGORIES = [
  { _id: "cat-brake", name: "Braking System", status: "ACTIVE" },
  { _id: "cat-filter", name: "Filters", status: "ACTIVE" },
  { _id: "cat-engine", name: "Engine Components", status: "ACTIVE" },
  { _id: "cat-suspension", name: "Suspension", status: "ACTIVE" },
];

export const MOCK_BRANDS = [
  { _id: "brd-bosch", name: "Bosch", country: "Germany", status: "ACTIVE" },
  { _id: "brd-toyota", name: "Toyota Genuine", country: "Japan", status: "ACTIVE" },
  { _id: "brd-denso", name: "Denso", country: "Japan", status: "ACTIVE" },
  { _id: "brd-febest", name: "Febest", country: "Germany", status: "ACTIVE" },
];

export const MOCK_SUPPLIERS = [
  { _id: "sup-001", name: "AutoHub Wholesale", phone: "+94 77 332 1144", address: "Colombo", email: "sales@autohub.lk", status: "ACTIVE" },
  { _id: "sup-002", name: "Prime Engine Parts", phone: "+94 71 334 2121", address: "Kandy", email: "orders@primeengine.lk", status: "ACTIVE" },
  { _id: "sup-003", name: "DriveLine Imports", phone: "+94 76 111 3434", address: "Negombo", email: "support@driveline.lk", status: "ACTIVE" },
];

export const MOCK_CUSTOMERS = [
  { _id: "cus-001", name: "M. Naufal", phone: "+94 77 400 9988", address: "Wellawatte", vehicleInfo: "Toyota Axio NZE141" },
  { _id: "cus-002", name: "J. Perera", phone: "+94 71 325 6677", address: "Nugegoda", vehicleInfo: "Honda Fit GP5" },
  { _id: "cus-003", name: "S. Imthiyas", phone: "+94 76 887 3388", address: "Dehiwala", vehicleInfo: "Nissan Sunny FB15" },
];

export const MOCK_PRODUCTS: ProductItem[] = [
  {
    _id: "prd-001",
    name: "Front Brake Pad Set",
    partNumber: "BP-AXIO-202",
    barcode: "8901224345601",
    categoryId: "cat-brake",
    categoryName: "Braking System",
    brandId: "brd-bosch",
    brandName: "Bosch",
    vehicleCompatibility: ["Toyota Axio", "Toyota Corolla 141"],
    buyPrice: 5600,
    sellPrice: 7450,
    stockQty: 26,
    minStockLevel: 10,
    supplierId: "sup-001",
    supplierName: "AutoHub Wholesale",
    status: "ACTIVE",
    createdAt: "2026-03-15T08:12:00.000Z",
  },
  {
    _id: "prd-002",
    name: "Oil Filter",
    partNumber: "OF-DNS-817",
    barcode: "8901224345602",
    categoryId: "cat-filter",
    categoryName: "Filters",
    brandId: "brd-denso",
    brandName: "Denso",
    vehicleCompatibility: ["Honda Fit GP5", "Toyota Prius ZVW30"],
    buyPrice: 1450,
    sellPrice: 2200,
    stockQty: 62,
    minStockLevel: 20,
    supplierId: "sup-002",
    supplierName: "Prime Engine Parts",
    status: "ACTIVE",
    createdAt: "2026-03-10T04:25:00.000Z",
  },
  {
    _id: "prd-003",
    name: "Engine Mount Rear",
    partNumber: "EM-REAR-119",
    barcode: "8901224345603",
    categoryId: "cat-engine",
    categoryName: "Engine Components",
    brandId: "brd-febest",
    brandName: "Febest",
    vehicleCompatibility: ["Nissan Sunny FB15"],
    buyPrice: 3500,
    sellPrice: 4900,
    stockQty: 8,
    minStockLevel: 12,
    supplierId: "sup-003",
    supplierName: "DriveLine Imports",
    status: "ACTIVE",
    createdAt: "2026-03-20T06:12:00.000Z",
  },
  {
    _id: "prd-004",
    name: "Front Shock Absorber",
    partNumber: "SH-FR-551",
    barcode: "8901224345604",
    categoryId: "cat-suspension",
    categoryName: "Suspension",
    brandId: "brd-toyota",
    brandName: "Toyota Genuine",
    vehicleCompatibility: ["Toyota Corolla 121"],
    buyPrice: 9100,
    sellPrice: 11950,
    stockQty: 14,
    minStockLevel: 8,
    supplierId: "sup-001",
    supplierName: "AutoHub Wholesale",
    status: "ACTIVE",
    createdAt: "2026-03-05T07:02:00.000Z",
  },
];

export const MOCK_SALES = [
  {
    _id: "sal-001",
    invoiceNo: "INV-20260328-0001",
    customerName: "M. Naufal",
    cashierName: "Kasun Perera",
    paymentMethod: "CASH",
    grandTotal: 9650,
    createdAt: "2026-03-28T06:12:00.000Z",
  },
  {
    _id: "sal-002",
    invoiceNo: "INV-20260328-0002",
    customerName: "Walk-in Customer",
    cashierName: "Kasun Perera",
    paymentMethod: "CARD",
    grandTotal: 4400,
    createdAt: "2026-03-28T08:45:00.000Z",
  },
  {
    _id: "sal-003",
    invoiceNo: "INV-20260327-0019",
    customerName: "J. Perera",
    cashierName: "Kasun Perera",
    paymentMethod: "CASH",
    grandTotal: 11950,
    createdAt: "2026-03-27T12:10:00.000Z",
  },
];

export const MOCK_DASHBOARD_SUMMARY = {
  totalSales: 786450,
  todaySales: 14050,
  totalProducts: 1240,
  lowStockItems: 37,
  totalCustomers: 529,
  totalSuppliers: 42,
  monthlyPurchase: 502300,
  recentSales: MOCK_SALES,
};
