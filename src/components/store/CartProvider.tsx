"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine, StoreProduct, StoreProductVariant } from "@/lib/store/types";
import { canSelfFit } from "@/lib/store/fitting";
import { cartCount, cartSubscriptionTotals, cartSubtotal } from "@/lib/store/format";

const STORAGE_KEY = "travio.cart.v1";

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotalPence: number;
  subscriptionTotals: { monthly: number; yearly: number };
  isDrawerOpen: boolean;
  isReady: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    product: StoreProduct,
    variant?: StoreProductVariant | null,
    quantity?: number
  ) => void;
  setQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  removeItem: (productId: string, variantId: string | null) => void;
  clear: () => void;
  requiresFitting: boolean;
  /** True when every line may be fitted by the customer. */
  canSelfFitBasket: boolean;
  /** The first line that rules self-fit out, for explaining why. */
  selfFitBlockedBy: CartLine | null;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const sameLine = (l: CartLine, productId: string, variantId: string | null) =>
  l.productId === productId && (l.variantId ?? null) === (variantId ?? null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Load once on mount; the basket is deliberately client-only until checkout.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => l?.productId && l?.quantity > 0));
      }
    } catch {
      // A corrupt basket should not take the store down.
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage full or blocked: the basket still works for this session */
    }
  }, [lines, isReady]);

  const addItem = useCallback(
    (product: StoreProduct, variant?: StoreProductVariant | null, quantity = 1) => {
      const variantId = variant?.id ?? null;
      const maxQuantity = variant
        ? variant.track_inventory
          ? variant.stock_quantity
          : null
        : product.track_inventory
          ? product.stock_quantity
          : null;

      setLines((current) => {
        const existing = current.find((l) => sameLine(l, product.id, variantId));
        if (existing) {
          const next = existing.quantity + quantity;
          return current.map((l) =>
            sameLine(l, product.id, variantId)
              ? { ...l, quantity: maxQuantity ? Math.min(next, maxQuantity) : next }
              : l
          );
        }
        const line: CartLine = {
          productId: product.id,
          variantId,
          slug: product.slug,
          name: product.name,
          variantName: variant?.name ?? null,
          pricePence: variant?.price_pence ?? product.price_pence,
          imageUrl: product.images?.[0]?.url ?? null,
          quantity: maxQuantity ? Math.min(quantity, Math.max(maxQuantity, 1)) : quantity,
          subscriptionPricePence: product.subscription_required
            ? product.subscription_price_pence
            : null,
          subscriptionInterval: product.subscription_interval,
          requiresInstallation: product.installation_required,
          thatchamCategory: product.thatcham_category,
          fittingType: product.fitting_type,
          maxQuantity,
        };
        return [...current, line];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const setQuantity = useCallback((productId: string, variantId: string | null, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((l) => !sameLine(l, productId, variantId))
        : current.map((l) =>
            sameLine(l, productId, variantId)
              ? { ...l, quantity: l.maxQuantity ? Math.min(quantity, l.maxQuantity) : quantity }
              : l
          )
    );
  }, []);

  const removeItem = useCallback((productId: string, variantId: string | null) => {
    setLines((current) => current.filter((l) => !sameLine(l, productId, variantId)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      subtotalPence: cartSubtotal(lines),
      subscriptionTotals: cartSubscriptionTotals(lines),
      isDrawerOpen,
      isReady,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      setQuantity,
      removeItem,
      clear,
      requiresFitting: lines.some((l) => l.requiresInstallation),
      // Self-fit is offered only when every line in the basket allows it. A
      // basket holding one Thatcham tracker and one plug-in needs an engineer,
      // because the certificate is what the insurer wants.
      canSelfFitBasket:
        lines.length > 0 &&
        lines.every((l) =>
          canSelfFit({
            thatcham_category: l.thatchamCategory ?? null,
            fitting_type: l.fittingType ?? null,
          })
        ),
      selfFitBlockedBy:
        lines.find(
          (l) =>
            !canSelfFit({
              thatcham_category: l.thatchamCategory ?? null,
              fitting_type: l.fittingType ?? null,
            })
        ) ?? null,
    }),
    [lines, isDrawerOpen, isReady, addItem, setQuantity, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside a CartProvider");
  return ctx;
}
