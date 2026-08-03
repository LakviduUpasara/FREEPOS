"use client";

import { CustomerQuickAddDialog } from "@/features/customers/components/customer-quick-add-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import { usePosStore } from "@/store/pos-store";
import type { ProductItem } from "@/types/product";
import { Barcode, Banknote, CreditCard, Delete, GripVertical, Minus, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type PosTerminalProps = {
  products: ProductItem[];
  customers: Array<{ _id: string; name: string; phone: string }>;
};

type PanelWidths = {
  products: number;
  cart: number;
  checkout: number;
};

type LayoutMode = "balanced" | "product-focus" | "checkout-focus" | "custom";
type ResizeHandle = "products-cart" | "cart-checkout";

type PersistedLayout = {
  mode: LayoutMode;
  productsWidth: number;
  cartWidth: number;
  checkoutWidth: number;
};

const LAYOUT_STORAGE_KEY = "lakvidupos_pos_layout";
const RESIZE_HANDLE_WIDTH = 14;
const MIN_PANEL_WIDTHS = {
  products: 420,
  cart: 360,
  checkout: 360,
} as const;
const MIN_TERMINAL_WIDTH = MIN_PANEL_WIDTHS.products + MIN_PANEL_WIDTHS.cart + MIN_PANEL_WIDTHS.checkout + RESIZE_HANDLE_WIDTH * 2;
const LAYOUT_PRESETS: Record<Exclude<LayoutMode, "custom">, PanelWidths> = {
  balanced: { products: 42, cart: 28, checkout: 30 },
  "product-focus": { products: 50, cart: 25, checkout: 25 },
  "checkout-focus": { products: 35, cart: 25, checkout: 40 },
};

const KEYPAD_ROWS = [
  ["7", "8", "9"],
  ["4", "5", "6"],
  ["1", "2", "3"],
  ["C", "0", "backspace"],
] as const;
const CASH_INPUT_PATTERN = /^\d*(\.\d{0,2})?$/;

function normalizePanelWidths(widths: PanelWidths): PanelWidths {
  const total = widths.products + widths.cart + widths.checkout;
  if (!Number.isFinite(total) || total <= 0) {
    return LAYOUT_PRESETS.balanced;
  }

  return {
    products: Number(((widths.products / total) * 100).toFixed(2)),
    cart: Number(((widths.cart / total) * 100).toFixed(2)),
    checkout: Number((100 - (widths.products / total) * 100 - (widths.cart / total) * 100).toFixed(2)),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getProductBadge(name: string, partNumber: string) {
  const seed = (partNumber || name).replace(/[^A-Za-z0-9]/g, "");
  return seed.slice(0, 2).toUpperCase() || "PR";
}

function formatPaidAmountInput(value: string) {
  if (!value || value === ".") {
    return 0;
  }

  return Number(value);
}

function readSavedLayout(): { mode: LayoutMode; widths: PanelWidths } | null {
  if (typeof window === "undefined") {
    return null;
  }

  const saved = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
  if (!saved) {
    return null;
  }

  try {
    const parsed = JSON.parse(saved) as PersistedLayout;
    if (
      !parsed ||
      typeof parsed.productsWidth !== "number" ||
      typeof parsed.cartWidth !== "number" ||
      typeof parsed.checkoutWidth !== "number"
    ) {
      return null;
    }

    const mode: LayoutMode =
      parsed.mode === "balanced" || parsed.mode === "product-focus" || parsed.mode === "checkout-focus" || parsed.mode === "custom"
        ? parsed.mode
        : "balanced";

    return {
      mode,
      widths: normalizePanelWidths({
        products: parsed.productsWidth,
        cart: parsed.cartWidth,
        checkout: parsed.checkoutWidth,
      }),
    };
  } catch {
    return null;
  }
}

export function PosTerminal({ products, customers }: PosTerminalProps) {
  const router = useRouter();
  const terminalRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [paidAmountInput, setPaidAmountInput] = useState("0");
  const [submitting, setSubmitting] = useState(false);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("balanced");
  const [panelWidths, setPanelWidths] = useState<PanelWidths>(LAYOUT_PRESETS.balanced);
  const [dragState, setDragState] = useState<null | {
    handle: ResizeHandle;
    startX: number;
    startWidths: PanelWidths;
  }>(null);
  const {
    items,
    customerId,
    paymentMethod,
    globalDiscount,
    setCustomerId,
    setPaymentMethod,
    setGlobalDiscount,
    addItem,
    updateItemQty,
    updateItemDiscount,
    removeItem,
    clear,
  } = usePosStore();

  useEffect(() => {
    const storedLayout = readSavedLayout();
    if (!storedLayout) {
      return;
    }

    setLayoutMode(storedLayout.mode);
    setPanelWidths(storedLayout.widths);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const payload: PersistedLayout = {
      mode: layoutMode,
      productsWidth: Number(panelWidths.products.toFixed(2)),
      cartWidth: Number(panelWidths.cart.toFixed(2)),
      checkoutWidth: Number(panelWidths.checkout.toFixed(2)),
    };

    window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(payload));
  }, [layoutMode, panelWidths]);

  useEffect(() => {
    if (!dragState) {
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      const containerWidth = terminalRef.current?.clientWidth;
      if (!containerWidth) {
        return;
      }

      const totalPanelWidth = containerWidth - RESIZE_HANDLE_WIDTH * 2;
      const deltaX = event.clientX - dragState.startX;
      const startProductPx = (totalPanelWidth * dragState.startWidths.products) / 100;
      const startCartPx = (totalPanelWidth * dragState.startWidths.cart) / 100;
      const startCheckoutPx = (totalPanelWidth * dragState.startWidths.checkout) / 100;

      let nextWidths = dragState.startWidths;

      if (dragState.handle === "products-cart") {
        const maxProducts = totalPanelWidth - startCheckoutPx - MIN_PANEL_WIDTHS.cart;
        const nextProductPx = clamp(startProductPx + deltaX, MIN_PANEL_WIDTHS.products, maxProducts);
        const nextCartPx = totalPanelWidth - startCheckoutPx - nextProductPx;
        nextWidths = normalizePanelWidths({
          products: nextProductPx,
          cart: nextCartPx,
          checkout: startCheckoutPx,
        });
      }

      if (dragState.handle === "cart-checkout") {
        const maxCart = totalPanelWidth - startProductPx - MIN_PANEL_WIDTHS.checkout;
        const nextCartPx = clamp(startCartPx + deltaX, MIN_PANEL_WIDTHS.cart, maxCart);
        const nextCheckoutPx = totalPanelWidth - startProductPx - nextCartPx;
        nextWidths = normalizePanelWidths({
          products: startProductPx,
          cart: nextCartPx,
          checkout: nextCheckoutPx,
        });
      }

      setLayoutMode("custom");
      setPanelWidths(nextWidths);
    };

    const onPointerUp = () => {
      setDragState(null);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [dragState]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return products.slice(0, 24);
    }

    return products.filter((item) => item.name.toLowerCase().includes(q) || item.partNumber.toLowerCase().includes(q) || item.barcode.toLowerCase().includes(q));
  }, [products, search]);

  const customerOptions = useMemo(
    () => customers.map((customer) => ({ label: `${customer.name} (${customer.phone})`, value: customer._id })),
    [customers]
  );

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.unitPrice * item.quantity - item.discount, 0), [items]);
  const grandTotal = subtotal - globalDiscount;
  const paidAmount = formatPaidAmountInput(paidAmountInput);
  const balanceDue = Math.max(grandTotal - paidAmount, 0);
  const changeAmount = Math.max(paidAmount - grandTotal, 0);
  const cartItemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const applyPreset = (mode: Exclude<LayoutMode, "custom">) => {
    setLayoutMode(mode);
    setPanelWidths(LAYOUT_PRESETS[mode]);
  };

  const addProductToCart = (product: ProductItem) => {
    addItem({
      productId: product._id,
      name: product.name,
      partNumber: product.partNumber,
      unitPrice: product.sellPrice,
      stockQty: product.stockQty,
    });
  };

  const submitBarcode = () => {
    const code = barcodeInput.trim().toLowerCase();
    if (!code) {
      return;
    }

    const product = products.find(
      (item) => item.barcode.toLowerCase() === code || item.partNumber.toLowerCase() === code || item.name.toLowerCase() === code
    );

    if (!product) {
      toast.error("No product found for barcode or part number");
      return;
    }

    addProductToCart(product);
    setBarcodeInput("");
    toast.success(`${product.name} added`);
  };

  const setExactCash = () => {
    setPaymentMethod("CASH");
    setPaidAmountInput(grandTotal.toFixed(2));
  };

  const setCardPayment = () => {
    setPaymentMethod("CARD");
    setPaidAmountInput(grandTotal.toFixed(2));
  };

  const beginResize = (handle: ResizeHandle, clientX: number) => {
    setDragState({
      handle,
      startX: clientX,
      startWidths: panelWidths,
    });
  };

  const updatePaidAmountInput = (value: string) => {
    if (!CASH_INPUT_PATTERN.test(value)) {
      return;
    }

    setPaidAmountInput(value);
  };

  const handleCashInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    updatePaidAmountInput(event.target.value);
  };

  const handleKeypadInput = (value: string) => {
    if (value === "C") {
      setPaidAmountInput("0");
      return;
    }

    if (value === "backspace") {
      setPaidAmountInput((current) => {
        if (current.length <= 1) {
          return "0";
        }

        const next = current.slice(0, -1);
        return next || "0";
      });
      return;
    }

    if (value === ".") {
      setPaidAmountInput((current) => {
        const base = current || "0";
        if (base.includes(".")) {
          return base;
        }

        return `${base}.`;
      });
      return;
    }

    setPaidAmountInput((current) => {
      const base = current === "0" ? value : `${current}${value}`;
      return CASH_INPUT_PATTERN.test(base) ? base : current;
    });
  };

  const onCompleteSale = async () => {
    if (!items.length) {
      toast.error("Cart is empty");
      return;
    }

    if (paidAmount < grandTotal) {
      toast.error("Paid amount is less than grand total");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customerId || undefined,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
          })),
          discount: globalDiscount,
          paymentMethod,
          paidAmount,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to complete sale");
      }

      toast.success(`Sale completed. Invoice ${data.sale.invoiceNo}`);
      clear();
      setPaidAmountInput("0");
      router.push(`/invoice/${data.sale._id}?print=true`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to complete sale");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="border-border/80 bg-card/90 shadow-sm">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div>
            <p className="text-base font-semibold text-foreground">POS layout</p>
            <p className="text-sm text-muted-foreground">Drag the dividers between Products, Cart, and Checkout or switch to a preset.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={layoutMode === "balanced" ? "default" : "outline"}
              className="h-11 rounded-xl px-5 text-base"
              onClick={() => applyPreset("balanced")}
            >
              Balanced
            </Button>
            <Button
              type="button"
              variant={layoutMode === "product-focus" ? "default" : "outline"}
              className="h-11 rounded-xl px-5 text-base"
              onClick={() => applyPreset("product-focus")}
            >
              Product Focus
            </Button>
            <Button
              type="button"
              variant={layoutMode === "checkout-focus" ? "default" : "outline"}
              className="h-11 rounded-xl px-5 text-base"
              onClick={() => applyPreset("checkout-focus")}
            >
              Checkout Focus
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-x-auto pb-2">
        <div
          ref={terminalRef}
          className="grid items-stretch"
          style={{
            minWidth: `${MIN_TERMINAL_WIDTH}px`,
            gridTemplateColumns: `${panelWidths.products}% ${RESIZE_HANDLE_WIDTH}px ${panelWidths.cart}% ${RESIZE_HANDLE_WIDTH}px ${panelWidths.checkout}%`,
          }}
        >
          <Card className="flex min-w-0 min-h-[700px] flex-col rounded-r-none border-r-0 shadow-sm">
            <CardHeader className="gap-2 border-b border-border/70 pb-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-[1.95rem] font-bold tracking-tight">Products</CardTitle>
                  <CardDescription className="mt-1 text-base">Search and tap a product to add it to the bill quickly.</CardDescription>
                </div>
                <div className="rounded-full border border-primary/15 bg-primary/5 px-4 py-2 text-base font-semibold text-primary">
                  {filteredProducts.length} shown
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-5 overflow-hidden p-5">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by product name, part number, or barcode"
                  className="h-16 rounded-2xl pl-12 pr-4 text-lg"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  autoFocus
                />
              </div>

              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Barcode className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Scan barcode or enter part number"
                    className="h-14 rounded-2xl pl-12 text-base"
                    value={barcodeInput}
                    onChange={(event) => setBarcodeInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        submitBarcode();
                      }
                    }}
                  />
                </div>
                <Button type="button" className="h-14 rounded-2xl px-5" onClick={submitBarcode}>
                  Add
                </Button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto pr-2">
                {filteredProducts.map((product) => (
                  <button
                    key={product._id}
                    type="button"
                    onClick={() => addProductToCart(product)}
                    className="w-full touch-manipulation rounded-2xl border border-border/80 bg-card px-4 py-4 text-left shadow-sm transition hover:border-primary/35 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 active:scale-[0.995]"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">
                        {getProductBadge(product.name, product.partNumber)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[1.75rem] font-semibold leading-tight text-foreground">{product.name}</p>
                        <p className="mt-1 text-[1.05rem] text-muted-foreground">{product.partNumber}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[1.9rem] font-bold text-primary">{formatCurrency(product.sellPrice)}</p>
                        <span className="mt-2 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-base font-semibold text-emerald-700">
                          Stock {product.stockQty}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}

                {!filteredProducts.length ? (
                  <div className="flex h-full min-h-52 items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/20 p-8 text-center text-lg text-muted-foreground">
                    No matching products found. Try a different product name, part number, or barcode.
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <div
            role="separator"
            aria-label="Resize products and cart panels"
            aria-orientation="vertical"
            className="group flex cursor-col-resize touch-none items-center justify-center border-y border-border/70 bg-background/60"
            onPointerDown={(event) => beginResize("products-cart", event.clientX)}
          >
            <div className="flex h-28 w-8 items-center justify-center rounded-full border border-border/70 bg-card shadow-sm transition group-hover:border-primary/35 group-hover:bg-primary/5">
              <GripVertical className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>

          <Card className="flex min-w-0 min-h-[700px] flex-col rounded-none border-r-0 shadow-sm">
            <CardHeader className="gap-2 border-b border-border/70 pb-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-[1.95rem] font-bold tracking-tight">Cart</CardTitle>
                  <CardDescription className="mt-1 text-base">Adjust quantities, discounts, and remove items with large touch controls.</CardDescription>
                </div>
                <div className="rounded-full border border-border/80 bg-muted/50 px-4 py-2 text-base font-semibold text-foreground">
                  {cartItemCount} items
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-5 overflow-hidden p-5">
              <div className="rounded-2xl border border-border/70 bg-muted/15 px-4 py-3">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Active Bill</p>
                <p className="mt-1 text-xl font-semibold text-foreground">{items.length ? `${items.length} line items ready to checkout` : "Add products to begin billing"}</p>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto pr-2">
                {items.length ? (
                  items.map((item) => (
                    <div key={item.productId} className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[1.65rem] font-semibold leading-tight text-foreground">{item.name}</p>
                          <p className="mt-1 text-base text-muted-foreground">{item.partNumber}</p>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-12 w-12 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => removeItem(item.productId)}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="h-14 w-14 rounded-2xl"
                          onClick={() => updateItemQty(item.productId, item.quantity - 1)}
                        >
                          <Minus className="h-5 w-5" />
                        </Button>
                        <Input
                          className="h-14 w-20 rounded-2xl text-center text-[1.4rem] font-semibold"
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(event) => updateItemQty(item.productId, Number(event.target.value))}
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="h-14 w-14 rounded-2xl"
                          onClick={() => updateItemQty(item.productId, item.quantity + 1)}
                        >
                          <Plus className="h-5 w-5" />
                        </Button>
                        <span className="rounded-full border border-border/80 bg-muted/50 px-3 py-2 text-sm font-semibold text-muted-foreground">
                          Stock {item.stockQty}
                        </span>
                      </div>

                      <div className="mt-4 flex items-end justify-between gap-4">
                        <div className="w-32">
                          <Label className="text-sm font-semibold text-muted-foreground">Line Discount</Label>
                          <Input
                            className="mt-2 h-12 rounded-2xl text-right text-lg"
                            type="number"
                            value={item.discount}
                            onChange={(event) => updateItemDiscount(item.productId, Number(event.target.value))}
                          />
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Line Total</p>
                          <p className="mt-1 text-[1.75rem] font-bold text-foreground">{formatCurrency(item.quantity * item.unitPrice - item.discount)}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex h-full min-h-64 items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/20 p-8 text-center">
                    <div className="space-y-2">
                      <p className="text-xl font-semibold text-foreground">Cart is empty</p>
                      <p className="text-base text-muted-foreground">Tap a product from the Products panel to start the bill.</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div
            role="separator"
            aria-label="Resize cart and checkout panels"
            aria-orientation="vertical"
            className="group flex cursor-col-resize touch-none items-center justify-center border-y border-border/70 bg-background/60"
            onPointerDown={(event) => beginResize("cart-checkout", event.clientX)}
          >
            <div className="flex h-28 w-8 items-center justify-center rounded-full border border-border/70 bg-card shadow-sm transition group-hover:border-primary/35 group-hover:bg-primary/5">
              <GripVertical className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>

          <Card className="flex min-w-0 min-h-[700px] flex-col rounded-l-none shadow-sm">
            <CardHeader className="gap-2 border-b border-border/70 pb-5">
              <CardTitle className="text-[1.95rem] font-bold tracking-tight">Checkout</CardTitle>
              <CardDescription className="text-base">Large cash entry, clear totals, and touch-friendly checkout actions.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-5 p-5">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-foreground">Customer</Label>
                  <Select
                    options={customerOptions}
                    placeholder="Walk-in customer"
                    value={customerId || ""}
                    onChange={(event) => setCustomerId(event.target.value || undefined)}
                    className="h-14 rounded-2xl text-lg"
                  />
                </div>

                <CustomerQuickAddDialog
                  onCreated={(id) => setCustomerId(id)}
                  triggerClassName="h-14 w-full rounded-2xl text-lg font-semibold"
                />

                <div className="space-y-2">
                  <Label className="text-base font-semibold text-foreground">Payment Method</Label>
                  <Select
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value as "CASH" | "CARD" | "BANK_TRANSFER" | "MOBILE_PAYMENT")}
                    className="h-14 rounded-2xl text-lg"
                    options={[
                      { label: "Cash", value: "CASH" },
                      { label: "Card", value: "CARD" },
                      { label: "Bank Transfer", value: "BANK_TRANSFER" },
                      { label: "Mobile Payment", value: "MOBILE_PAYMENT" },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button type="button" variant="outline" className="h-14 rounded-2xl text-base font-semibold" onClick={setExactCash} disabled={!items.length}>
                    <Banknote className="mr-2 h-5 w-5" />
                    Exact Cash
                  </Button>
                  <Button type="button" variant="outline" className="h-14 rounded-2xl text-base font-semibold" onClick={setCardPayment} disabled={!items.length}>
                    <CreditCard className="mr-2 h-5 w-5" />
                    Card Paid
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-4 rounded-3xl border border-border/80 bg-secondary/35 p-5">
                <div className="flex items-center justify-between text-[1.35rem]">
                  <span className="font-medium text-foreground">Subtotal</span>
                  <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
                </div>

                <div className="space-y-2">
                  <Label className="text-base font-semibold text-foreground">Discount</Label>
                  <Input
                    type="number"
                    value={globalDiscount}
                    onChange={(event) => setGlobalDiscount(Number(event.target.value))}
                    className="h-16 rounded-2xl text-right text-[1.45rem] font-semibold"
                  />
                </div>

                <div className="rounded-2xl border border-primary/15 bg-card px-4 py-4">
                  <p className="text-base font-semibold uppercase tracking-[0.18em] text-muted-foreground">Total</p>
                  <p className="mt-2 text-[3.1rem] font-bold leading-none text-primary">{formatCurrency(grandTotal)}</p>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-[1.5rem] font-semibold text-foreground">Cash Received</Label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={paidAmountInput}
                  onChange={handleCashInputChange}
                  onBlur={() => {
                    if (!paidAmountInput) {
                      setPaidAmountInput("0");
                    }
                  }}
                  className="h-20 rounded-3xl px-5 text-right text-[2rem] font-bold"
                />
                <div className="grid grid-cols-4 gap-2">
                  {[500, 1000, 2000, 5000].map((amount) => (
                    <Button
                      key={amount}
                      type="button"
                      variant="outline"
                      className="h-12 rounded-xl text-base font-semibold"
                      onClick={() => setPaidAmountInput(String(paidAmount + amount))}
                    >
                      +{amount}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {KEYPAD_ROWS.flat().map((keyValue) => {
                  const isClear = keyValue === "C";
                  const isBackspace = keyValue === "backspace";

                  return (
                    <Button
                      key={keyValue}
                      type="button"
                      variant="outline"
                      className={[
                        "h-20 touch-manipulation rounded-2xl text-[2rem] font-semibold shadow-sm transition active:scale-[0.985]",
                        isClear ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-700" : "",
                        isBackspace ? "text-[1.2rem]" : "",
                      ].join(" ")}
                      onClick={() => handleKeypadInput(keyValue)}
                    >
                      {isBackspace ? <Delete className="h-7 w-7" /> : keyValue}
                    </Button>
                  );
                })}

                <Button
                  type="button"
                  variant="outline"
                  className="col-span-3 h-[4.5rem] touch-manipulation rounded-2xl text-[1.75rem] font-semibold shadow-sm transition active:scale-[0.985]"
                  onClick={() => handleKeypadInput(".")}
                >
                  Decimal
                </Button>
              </div>

              <div
                className={[
                  "rounded-3xl border px-5 py-5",
                  balanceDue > 0 ? "border-red-200 bg-red-50" : "border-emerald-200 bg-emerald-50",
                ].join(" ")}
              >
                <p className="text-lg font-semibold uppercase tracking-[0.18em] text-muted-foreground">{balanceDue > 0 ? "Balance Due" : "Change"}</p>
                <p className={["mt-2 text-[2.8rem] font-bold leading-none", balanceDue > 0 ? "text-destructive" : "text-emerald-700"].join(" ")}>
                  {formatCurrency(balanceDue > 0 ? balanceDue : changeAmount)}
                </p>
              </div>

              <div className="mt-auto space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-14 w-full rounded-2xl text-lg font-semibold"
                  onClick={() => {
                    clear();
                    setPaidAmountInput("0");
                  }}
                >
                  Cancel Bill
                </Button>
                <Button type="button" className="h-[4.5rem] w-full rounded-2xl text-[1.45rem] font-semibold" onClick={onCompleteSale} disabled={submitting}>
                  {submitting ? "Processing..." : "Print & Checkout"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
