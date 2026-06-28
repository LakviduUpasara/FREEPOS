export const PAYMENT_METHODS = ["CASH", "CARD", "BANK_TRANSFER", "MOBILE_PAYMENT"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
