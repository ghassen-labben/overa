import { cookies } from "next/headers";
import {
  CART_COOKIE_NAME,
  LANG_COOKIE_NAME,
  THEME_COOKIE_NAME,
  WISHLIST_COOKIE_NAME,
  parseCartCookie,
  parseLocaleCookie,
  parseThemeCookie,
  parseWishlistCookie,
} from "./cookies";
import type { CartCookieItem, Locale, Theme } from "./types";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return parseLocaleCookie(cookieStore.get(LANG_COOKIE_NAME)?.value);
}

export async function getServerTheme(): Promise<Theme> {
  const cookieStore = await cookies();
  return parseThemeCookie(cookieStore.get(THEME_COOKIE_NAME)?.value);
}

export async function getServerCartCookie(): Promise<CartCookieItem[]> {
  const cookieStore = await cookies();
  return parseCartCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
}

export async function getServerWishlistCookie(): Promise<number[]> {
  const cookieStore = await cookies();
  return parseWishlistCookie(cookieStore.get(WISHLIST_COOKIE_NAME)?.value);
}
