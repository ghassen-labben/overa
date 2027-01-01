"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Cookie, Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { formatTnd } from "@/lib/i18n";
import { useStore } from "./StoreProvider";
import styles from "./CartDrawer.module.css";

export function WishlistDrawer() {
  const {
    locale,
    t,
    wishlistProducts,
    isWishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore();

  if (!isWishlistOpen) return null;

  return (
    <>
      <div className={styles.backdrop} onClick={() => setWishlistOpen(false)} aria-hidden="true" />
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label={t.wishlist.title}>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h2 className={styles.title}>{t.wishlist.title}</h2>
            <span className={styles.countPill}>{wishlistProducts.length}</span>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={t.nav.close}
            onClick={() => setWishlistOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.body}>
          {wishlistProducts.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <Heart size={22} />
              </div>
              <p className={styles.emptySub}>{t.wishlist.empty}</p>
              <Link
                href="/parfums"
                className="btn btn-outline"
                onClick={() => setWishlistOpen(false)}
              >
                {t.cart.emptyShop}
              </Link>
            </div>
          ) : (
            <>
              {wishlistProducts.map((p) => {
                const defaultSize = p.stock_50ml > 0 ? "50ml" : "100ml";
                const avail = defaultSize === "50ml" ? p.stock_50ml : p.stock_100ml;
                return (
                  <div key={p.id} className={styles.item}>
                    <Link href={`/parfums/${p.slug}`} onClick={() => setWishlistOpen(false)}>
                      <Image
                        src={p.image_url}
                        alt={p.name}
                        width={76}
                        height={76}
                        className={styles.thumb}
                      />
                    </Link>
                    <div className={styles.itemContent}>
                      <div className={styles.itemTop}>
                        <Link
                          href={`/parfums/${p.slug}`}
                          className={styles.itemName}
                          onClick={() => setWishlistOpen(false)}
                        >
                          {p.name}
                        </Link>
                        <button
                          type="button"
                          className={styles.removeBtn}
                          aria-label={t.cart.remove}
                          onClick={() => toggleWishlist(p)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <p className={styles.itemSub}>
                        {t.product.inspiredBy} {p.inspired_by}
                      </p>
                      <div className={styles.itemBottom}>
                        <span className={styles.itemPrice}>
                          {formatTnd(p.price_50ml, locale)} / {formatTnd(p.price_100ml, locale)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={avail === 0}
                          onClick={() => {
                            setWishlistOpen(false);
                            addToCart(p, defaultSize, 1, false);
                          }}
                        >
                          <ShoppingBag size={13} aria-hidden="true" />
                          {defaultSize === "50ml" ? "50 ml" : "100 ml"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className={styles.cookieBanner}>
                <Cookie size={14} color="var(--accent-champagne)" style={{ flexShrink: 0 }} aria-hidden="true" />
                <span>{t.wishlist.cookieNote}</span>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
