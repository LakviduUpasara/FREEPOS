import { type ClassValue, clsx } from "clsx";
import { format } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value: Date | string): string {
  return format(typeof value === "string" ? new Date(value) : value, "dd MMM yyyy, hh:mm a");
}

export function generateInvoiceNo(sequence: number, date = new Date()): string {
  const dateKey = format(date, "yyyyMMdd");
  return `INV-${dateKey}-${String(sequence).padStart(4, "0")}`;
}

export function toSlug(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}
