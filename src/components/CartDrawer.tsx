"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Cookie, Gift, Minus, Plus, ShoppingBag, Sparkles, Trash2, Truck, X } from "lucide-react";
import { FREE_DELIVERY_THRESHOLD_TND } from "@/lib/constants";
import { formatTnd } from "@/lib/i18n";
import { useStore } from "./StoreProvider";
import styles from "./CartDrawer.module.css";

export function CartDrawer() {
  const {
    locale,
    t,
    hydratedCart,
    cartCount,
    cartSubtotal,
    cartGiftFee,
    cartDeliveryFee,
    cartTotal,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    toggleCartGift,
    removeFromCart,
    isHydratingCart,
  } = useStore();

  if (!isCartOpen) return null;

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD_TND - cartSubtotal);
  const pct = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD_TND) * 100);

  return (
    <>
      <div className={styles.backdrop} onClick={() => setCartOpen(false)} aria-hidden="true" />
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label={t.cart.title}>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h2 className={styles.title}>{t.cart.title}</h2>
            <span className={styles.countPill}>{cartCount}</span>
          </div>
          <button
            type="button"
            id="cart-close-btn"
            className={styles.closeBtn}
            aria-label={t.nav.close}
            onClick={() => setCartOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {cartCount > 0 && (
          <div className={styles.progressBox}>
            <p className={styles.progressText}>
              <Truck size={15} color="var(--accent-champagne)" aria-hidden="true" />
              {remaining > 0 ? (
                <span>
                  {t.cart.freeDeliveryRemaining.replace("{amount}", formatTnd(remaining, locale))}
                </span>
              ) : (
                <strong>{t.cart.freeDeliveryUnlocked}</strong>
              )}
            </p>
            <div className={styles.progressTrack} aria-hidden="true">
              <div className={styles.progressFill} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className={styles.body}>
          {cartCount === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <ShoppingBag size={24} />
              </div>
              <h3 className={styles.emptyTitle}>{t.cart.emptyTitle}</h3>
              <p className={styles.emptySub}>{t.cart.emptySub}</p>
              <div className={styles.emptyActions}>
                <Link
                  href="/quiz"
                  className="btn btn-primary"
                  onClick={() => setCartOpen(false)}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  {t.cart.emptyQuiz}
                </Link>
                <Link
                  href="/parfums"
                  className="btn btn-outline"
                  onClick={() => setCartOpen(false)}
                >
                  {t.cart.emptyShop}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {isHydratingCart && hydratedCart.length === 0 && (
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textAlign: "center", paddingBlock: 24 }}>
                  {locale === "fr" ? "Synchronisation du panier..." : "Syncing your bag..."}
                </p>
              )}

              {hydratedCart.map((item) => (
                <div key={`${item.product.id}-${item.size}`} className={styles.item}>
                  <Link
                    href={`/parfums/${item.product.slug}`}
                    onClick={() => setCartOpen(false)}
                  >
                    <Image
                      src={item.product.image_url}
                      alt={item.product.name}
                      width={76}
                      height={76}
                      className={styles.thumb}
                    />
                  </Link>

                  <div className={styles.itemContent}>
                    <div className={styles.itemTop}>
                      <Link
                        href={`/parfums/${item.product.slug}`}
                        className={styles.itemName}
                        onClick={() => setCartOpen(false)}
                      >
                        {item.product.name}
                      </Link>
                      <span className={styles.itemPrice}>
                        {formatTnd(item.lineTotal, locale)}
                      </span>
                    </div>

                    <div className={styles.itemSub}>
                      <span className={styles.sizePill}>
                        {item.size === "50ml" ? "50 ml" : "100 ml"}
                      </span>
                      <span>
                        {t.product.inspiredBy} {item.product.inspired_by}
                      </span>
                    </div>

                    <label className={styles.giftCheck}>
                      <input
                        type="checkbox"
                        checked={item.gift}
                        onChange={() => toggleCartGift(item.product.id, item.size)}
                      />
                      <Gift size={12} color="var(--accent-champagne)" aria-hidden="true" />
                      <span>{t.cart.giftToggle}</span>
                    </label>

                    <div className={styles.itemBottom}>
                      <div className={styles.stepper}>
                        <button
                          type="button"
                          className={styles.stepBtn}
                          aria-label={locale === "fr" ? "Diminuer quantité" : "Decrease quantity"}
                          onClick={() => updateCartQty(item.product.id, item.size, item.qty - 1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span className={styles.stepVal}>{item.qty}</span>
                        <button
                          type="button"
                          className={styles.stepBtn}
                          aria-label={locale === "fr" ? "Augmenter quantité" : "Increase quantity"}
                          disabled={item.qty >= item.stockAvailable}
                          onClick={() => updateCartQty(item.product.id, item.size, item.qty + 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className={styles.removeBtn}
                        aria-label={t.cart.remove}
                        onClick={() => removeFromCart(item.product.id, item.size)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className={styles.cookieBanner}>
                <Cookie size={14} color="var(--accent-champagne)" style={{ flexShrink: 0 }} aria-hidden="true" />
                <span>{t.cart.cookieNote}</span>
              </div>
            </>
          )}
        </div>

        {hydratedCart.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.sumRow}>
              <span>{t.cart.subtotal}</span>
              <span>{formatTnd(cartSubtotal, locale)}</span>
            </div>
            {cartGiftFee > 0 && (
              <div className={styles.sumRow}>
                <span>{t.cart.giftWrap}</span>
                <span>{formatTnd(cartGiftFee, locale)}</span>
              </div>
            )}
            <div className={styles.sumRow}>
              <span>{t.cart.delivery}</span>
              <span>
                {cartDeliveryFee === 0 ? t.cart.free : formatTnd(cartDeliveryFee, locale)}
              </span>
            </div>
            <div className={styles.sumTotal}>
              <span>{t.cart.totalEstimate}</span>
              <span>{formatTnd(cartTotal, locale)}</span>
            </div>
            <Link
              href="/commande"
              id="cart-checkout-btn"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: 4 }}
              onClick={() => setCartOpen(false)}
            >
              {t.cart.checkoutCta}
            </Link>
            <p className={styles.codNote}>{t.cart.codNote}</p>
          </div>
        )}
      </aside>
    </>
  );
}
