"use client";

import { create } from "zustand";

export type PosCartItem = {
  productId: string;
  name: string;
  partNumber: string;
  unitPrice: number;
  stockQty: number;
  quantity: number;
  discount: number;
};

type PosState = {
  customerId?: string;
  paymentMethod: "CASH" | "CARD" | "BANK_TRANSFER" | "MOBILE_PAYMENT";
  globalDiscount: number;
  items: PosCartItem[];
  setCustomerId: (customerId?: string) => void;
  setPaymentMethod: (method: PosState["paymentMethod"]) => void;
  setGlobalDiscount: (discount: number) => void;
  addItem: (item: Omit<PosCartItem, "quantity" | "discount">) => void;
  updateItemQty: (productId: string, quantity: number) => void;
  updateItemDiscount: (productId: string, discount: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
};

export const usePosStore = create<PosState>((set) => ({
  customerId: undefined,
  paymentMethod: "CASH",
  globalDiscount: 0,
  items: [],
  setCustomerId: (customerId) => set({ customerId }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setGlobalDiscount: (globalDiscount) => set({ globalDiscount: Math.max(0, globalDiscount) }),
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((line) => line.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((line) =>
            line.productId === item.productId
              ? {
                  ...line,
                  quantity: Math.min(line.quantity + 1, line.stockQty),
                }
              : line
          ),
        };
      }

      return {
        items: [
          ...state.items,
          {
            ...item,
            quantity: 1,
            discount: 0,
          },
        ],
      };
    }),
  updateItemQty: (productId, quantity) =>
    set((state) => ({
      items: state.items.map((line) =>
        line.productId === productId
          ? {
              ...line,
              quantity: Math.max(1, Math.min(quantity, line.stockQty)),
            }
          : line
      ),
    })),
  updateItemDiscount: (productId, discount) =>
    set((state) => ({
      items: state.items.map((line) =>
        line.productId === productId
          ? {
              ...line,
              discount: Math.max(0, discount),
            }
          : line
      ),
    })),
  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((line) => line.productId !== productId),
    })),
  clear: () =>
    set({
      items: [],
      customerId: undefined,
      globalDiscount: 0,
      paymentMethod: "CASH",
    }),
}));
