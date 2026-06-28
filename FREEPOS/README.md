# Spare Parts POS System

Production-style POS and inventory platform for automotive spare parts shops.

## Stack

- Next.js 16 App Router + TypeScript
- Tailwind CSS + shadcn-style UI components
- React Hook Form + Zod validation
- Zustand state management
- MongoDB + Mongoose
- JWT cookie auth + middleware-based RBAC

## Roles

- `SUPER_ADMIN`: full system access
- `CASHIER`: POS, customer quick add, own sales, invoice print, limited dashboard
- `INVENTORY_MANAGER`: products, stock, suppliers, purchases/GRN, inventory reports

## Core Features

- Role-aware dashboards
- POS billing with cart, discount, payment method, invoice generation and print
- Product catalog with spare-part-specific fields (part no, barcode, compatibility)
- Inventory and low stock alerting
- Purchases/GRN with automatic stock increase
- Sales completion with automatic stock decrease
- Customers and suppliers
- Reports, users, settings scaffolds
- Seed pipeline for realistic demo data

## Quick Start

1. Install dependencies

```bash
npm install
```

2. Configure environment

```bash
cp .env.example .env.local
```

3. Seed database (optional but recommended)

```bash
npm run seed
```

4. Run development server

```bash
npm run dev
```

## Demo Credentials

- `admin@sparepartspos.com` / `Admin@123`
- `cashier@sparepartspos.com` / `Cashier@123`
- `inventory@sparepartspos.com` / `Inventory@123`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`
- `npm run typecheck`
- `npm run seed`

## Project Structure

`src/app`, `src/components`, `src/features`, `src/lib`, `src/hooks`, `src/models`, `src/services`, `src/validations`, `src/types`, `src/constants`, `src/store`

## Notes

- If `MONGODB_URI` is not configured, the app uses realistic fallback mock data for UI exploration.
- API authorization is enforced per role, and route-level access is enforced in middleware.
