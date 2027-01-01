"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import {
  FREE_DELIVERY_THRESHOLD_TND,
  GIFT_WRAP_FEE_TND,
  STANDARD_DELIVERY_FEE_TND,
} from "@/lib/constants";
import {
  writeCartCookieClient,
  writeLocaleCookieClient,
  writeThemeCookieClient,
  writeWishlistCookieClient,
} from "@/lib/cookies";
import { dictionary } from "@/lib/i18n";
import type { CartCookieItem, HydratedCartItem, Locale, Product, ProductSize, Theme } from "@/lib/types";

interface StoreContextValue {
  locale: Locale;
  t: (typeof dictionary)[Locale];
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
  cartItems: CartCookieItem[];
  hydratedCart: HydratedCartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartGiftFee: number;
  cartDeliveryFee: number;
  cartTotal: number;
  isHydratingCart: boolean;
  addToCart: (product: Product, size: ProductSize, qty?: number, gift?: boolean) => void;
  updateCartQty: (productId: number, size: ProductSize, nextQty: number) => void;
  toggleCartGift: (productId: number, size: ProductSize) => void;
  removeFromCart: (productId: number, size: ProductSize) => void;
  clearCart: () => void;
  refreshCartProducts: () => Promise<void>;
  wishlistIds: number[];
  wishlistProducts: Product[];
  toggleWishlist: (product: Product) => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

interface StoreProviderProps {
  initialLocale: Locale;
  initialTheme: Theme;
  initialCart: CartCookieItem[];
  initialWishlist: number[];
  children: React.ReactNode;
}

export function StoreProvider({
  initialLocale,
  initialTheme,
  initialCart,
  initialWishlist,
  children,
}: StoreProviderProps) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [cartItems, setCartItems] = useState<CartCookieItem[]>(initialCart);
  const [wishlistIds, setWishlistIds] = useState<number[]>(initialWishlist);
  const [productMap, setProductMap] = useState<Record<number, Product>>({});
  const [isHydratingCart, setIsHydratingCart] = useState(false);

  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      writeLocaleCookieClient(next);
      if (typeof document !== "undefined") {
        document.documentElement.lang = next;
      }
      router.refresh();
    },
    [router]
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === "fr" ? "en" : "fr");
  }, [locale, setLocale]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    writeThemeCookieClient(next);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = next;
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const fetchProductsForIds = useCallback(async (ids: number[]) => {
    const clean = Array.from(new Set(ids.filter((id) => id > 0)));
    if (clean.length === 0) return;
    setIsHydratingCart(true);
    try {
      const res = await fetch(`/api/products?ids=${clean.join(",")}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { products: Product[] };
      setProductMap((prev) => {
        const next = { ...prev };
        for (const p of data.products) next[p.id] = p;
        return next;
      });
    } catch {
      // Keep existing cached products on transient errors
    } finally {
      setIsHydratingCart(false);
    }
  }, []);

  const refreshCartProducts = useCallback(async () => {
    const ids = Array.from(new Set([...cartItems.map((i) => i.id), ...wishlistIds]));
    await fetchProductsForIds(ids);
  }, [cartItems, wishlistIds, fetchProductsForIds]);

  useEffect(() => {
    const allIds = Array.from(new Set([...initialCart.map((i) => i.id), ...initialWishlist]));
    if (allIds.length === 0) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/products?ids=${allIds.join(",")}`, { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = (await res.json()) as { products: Product[] };
        if (!active) return;
        setProductMap((prev) => {
          const next = { ...prev };
          for (const p of data.products) next[p.id] = p;
          return next;
        });
      } catch {
        // Keep cached state on transient errors
      }
    })();
    return () => {
      active = false;
    };
  }, [initialCart, initialWishlist]);

  // Lock body scroll when drawers/modals are open
  useEffect(() => {
    if (typeof document === "undefined") return;
    const locked = isCartOpen || isSearchOpen || isWishlistOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen, isSearchOpen, isWishlistOpen]);

  const persistCart = useCallback((next: CartCookieItem[]) => {
    setCartItems(next);
    writeCartCookieClient(next);
  }, []);

  const addToCart = useCallback(
    (product: Product, size: ProductSize, qty = 1, gift = false) => {
      const stock = size === "50ml" ? product.stock_50ml : product.stock_100ml;
      if (stock <= 0) return;

      setProductMap((prev) => ({ ...prev, [product.id]: product }));

      setCartItems((prev) => {
        const idx = prev.findIndex((item) => item.id === product.id && item.size === size);
        let next: CartCookieItem[];
        if (idx >= 0) {
          const updatedQty = Math.min(stock, Math.min(20, prev[idx].qty + qty));
          next = prev.map((item, i) =>
            i === idx ? { ...item, qty: updatedQty, gift: item.gift || gift } : item
          );
        } else {
          next = [
            ...prev,
            {
              id: product.id,
              size,
              qty: Math.min(stock, Math.max(1, qty)),
              gift,
            },
          ];
        }
        writeCartCookieClient(next);
        return next;
      });

      const sizeText = size === "50ml" ? "50 ml" : "100 ml";
      showToast(
        locale === "fr"
          ? `${product.name} (${sizeText}) ajouté au panier`
          : `${product.name} (${sizeText}) added to bag`
      );
      setCartOpen(true);
    },
    [locale, showToast]
  );

  const updateCartQty = useCallback(
    (productId: number, size: ProductSize, nextQty: number) => {
      if (nextQty <= 0) {
        const filtered = cartItems.filter((item) => !(item.id === productId && item.size === size));
        persistCart(filtered);
        return;
      }
      const product = productMap[productId];
      const maxStock = product
        ? size === "50ml"
          ? product.stock_50ml
          : product.stock_100ml
        : 20;
      const clamped = Math.min(20, Math.min(Math.max(1, maxStock), nextQty));
      const next = cartItems.map((item) =>
        item.id === productId && item.size === size ? { ...item, qty: clamped } : item
      );
      persistCart(next);
    },
    [cartItems, productMap, persistCart]
  );

  const toggleCartGift = useCallback(
    (productId: number, size: ProductSize) => {
      const next = cartItems.map((item) =>
        item.id === productId && item.size === size ? { ...item, gift: !item.gift } : item
      );
      persistCart(next);
    },
    [cartItems, persistCart]
  );

  const removeFromCart = useCallback(
    (productId: number, size: ProductSize) => {
      const next = cartItems.filter((item) => !(item.id === productId && item.size === size));
      persistCart(next);
    },
    [cartItems, persistCart]
  );

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setProductMap((prev) => ({ ...prev, [product.id]: product }));
      setWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        const next = exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
        writeWishlistCookieClient(next);
        showToast(
          exists
            ? locale === "fr"
              ? `${product.name} retiré des favoris`
              : `${product.name} removed from favorites`
            : locale === "fr"
            ? `${product.name} ajouté aux favoris`
            : `${product.name} saved to favorites`
        );
        return next;
      });
    },
    [locale, showToast]
  );

  const hydratedCart = useMemo<HydratedCartItem[]>(() => {
    const items: HydratedCartItem[] = [];
    for (const ci of cartItems) {
      const product = productMap[ci.id];
      if (!product) continue;
      const unitPrice = ci.size === "50ml" ? product.price_50ml : product.price_100ml;
      const stockAvailable = ci.size === "50ml" ? product.stock_50ml : product.stock_100ml;
      const effectiveQty = stockAvailable > 0 ? Math.min(ci.qty, stockAvailable) : ci.qty;
      items.push({
        product,
        size: ci.size,
        qty: effectiveQty,
        gift: ci.gift,
        unitPrice,
        stockAvailable,
        lineTotal: unitPrice * effectiveQty,
        giftTotal: ci.gift ? GIFT_WRAP_FEE_TND * effectiveQty : 0,
      });
    }
    return items;
  }, [cartItems, productMap]);

  const wishlistProducts = useMemo<Product[]>(() => {
    return wishlistIds.map((id) => productMap[id]).filter(Boolean) as Product[];
  }, [wishlistIds, productMap]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => hydratedCart.reduce((sum, item) => sum + item.lineTotal, 0),
    [hydratedCart]
  );

  const cartGiftFee = useMemo(
    () => hydratedCart.reduce((sum, item) => sum + item.giftTotal, 0),
    [hydratedCart]
  );

  const cartDeliveryFee = useMemo(() => {
    if (cartSubtotal <= 0) return 0;
    return cartSubtotal >= FREE_DELIVERY_THRESHOLD_TND ? 0 : STANDARD_DELIVERY_FEE_TND;
  }, [cartSubtotal]);

  const cartTotal = cartSubtotal + cartGiftFee + cartDeliveryFee;

  const value = useMemo<StoreContextValue>(
    () => ({
      locale,
      t: dictionary[locale],
      setLocale,
      toggleLocale,
      theme,
      setTheme,
      toggleTheme,
      cartItems,
      hydratedCart,
      cartCount,
      cartSubtotal,
      cartGiftFee,
      cartDeliveryFee,
      cartTotal,
      isHydratingCart,
      addToCart,
      updateCartQty,
      toggleCartGift,
      removeFromCart,
      clearCart,
      refreshCartProducts,
      wishlistIds,
      wishlistProducts,
      toggleWishlist,
      isCartOpen,
      setCartOpen,
      isSearchOpen,
      setSearchOpen,
      isWishlistOpen,
      setWishlistOpen,
      showToast,
    }),
    [
      locale,
      setLocale,
      toggleLocale,
      theme,
      setTheme,
      toggleTheme,
      cartItems,
      hydratedCart,
      cartCount,
      cartSubtotal,
      cartGiftFee,
      cartDeliveryFee,
      cartTotal,
      isHydratingCart,
      addToCart,
      updateCartQty,
      toggleCartGift,
      removeFromCart,
      clearCart,
      refreshCartProducts,
      wishlistIds,
      wishlistProducts,
      toggleWishlist,
      isCartOpen,
      isSearchOpen,
      isWishlistOpen,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div className="overa-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} color="var(--accent-champagne)" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
