import type { CartCookieItem, Locale, ProductSize, Theme } from "./types";

export const CART_COOKIE_NAME = "overa_cart";
export const LANG_COOKIE_NAME = "overa_lang";
export const WISHLIST_COOKIE_NAME = "overa_wishlist";
export const THEME_COOKIE_NAME = "overa_theme";
export const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function isValidSize(value: unknown): value is ProductSize {
  return value === "50ml" || value === "100ml";
}

export function parseCartCookie(raw: string | undefined | null): CartCookieItem[] {
  if (!raw) return [];
  try {
    const decoded = raw.startsWith("[") ? raw : decodeURIComponent(raw);
    const parsed = JSON.parse(decoded);
    if (!Array.isArray(parsed)) return [];
    const seen = new Map<string, CartCookieItem>();
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const id = Number((entry as Record<string, unknown>).id);
      const size = (entry as Record<string, unknown>).size;
      const qtyRaw = Number((entry as Record<string, unknown>).qty);
      const gift = Boolean((entry as Record<string, unknown>).gift);
      if (!Number.isInteger(id) || id <= 0) continue;
      if (!isValidSize(size)) continue;
      const qty = Math.min(20, Math.max(1, Number.isFinite(qtyRaw) ? Math.floor(qtyRaw) : 1));
      const key = `${id}:${size}`;
      const existing = seen.get(key);
      if (existing) {
        existing.qty = Math.min(20, existing.qty + qty);
        existing.gift = existing.gift || gift;
      } else {
        seen.set(key, { id, size, qty, gift });
      }
    }
    return Array.from(seen.values()).slice(0, 30);
  } catch {
    return [];
  }
}

export function serializeCartCookie(items: CartCookieItem[]): string {
  const compact = items.slice(0, 30).map((item) => ({
    id: item.id,
    size: item.size,
    qty: Math.min(20, Math.max(1, Math.floor(item.qty))),
    gift: Boolean(item.gift),
  }));
  return encodeURIComponent(JSON.stringify(compact));
}

export function parseWishlistCookie(raw: string | undefined | null): number[] {
  if (!raw) return [];
  try {
    const decoded = raw.startsWith("[") ? raw : decodeURIComponent(raw);
    const parsed = JSON.parse(decoded);
    if (!Array.isArray(parsed)) return [];
    const ids = new Set<number>();
    for (const entry of parsed) {
      const id = Number(entry);
      if (Number.isInteger(id) && id > 0) ids.add(id);
    }
    return Array.from(ids).slice(0, 40);
  } catch {
    return [];
  }
}

export function parseLocaleCookie(raw: string | undefined | null): Locale {
  return raw === "en" ? "en" : "fr";
}

export function parseThemeCookie(raw: string | undefined | null): Theme {
  return raw === "light" ? "light" : "dark";
}

export function writeClientCookie(name: string, value: string, maxAgeSeconds = COOKIE_MAX_AGE_SECONDS): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${value}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax`;
}

export function writeCartCookieClient(items: CartCookieItem[]): void {
  writeClientCookie(CART_COOKIE_NAME, serializeCartCookie(items));
}

export function writeWishlistCookieClient(ids: number[]): void {
  writeClientCookie(WISHLIST_COOKIE_NAME, encodeURIComponent(JSON.stringify(ids.slice(0, 40))));
}

export function writeLocaleCookieClient(locale: Locale): void {
  writeClientCookie(LANG_COOKIE_NAME, locale, 60 * 60 * 24 * 365);
}

export function writeThemeCookieClient(theme: Theme): void {
  writeClientCookie(THEME_COOKIE_NAME, theme, 60 * 60 * 24 * 365);
}
