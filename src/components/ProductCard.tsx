"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag } from "lucide-react";
import { OLFACTORY_PILL_STYLES } from "@/lib/constants";
import { formatTnd, translateAccord, translateGender } from "@/lib/i18n";
import type { Product, ProductSize } from "@/lib/types";
import { useStore } from "./StoreProvider";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  product: Product;
  defaultSize?: ProductSize;
}

export function ProductCard({ product, defaultSize }: ProductCardProps) {
  const { locale, t, addToCart, wishlistIds, toggleWishlist } = useStore();
  const initialSize: ProductSize =
    defaultSize || (product.stock_50ml > 0 ? "50ml" : product.stock_100ml > 0 ? "100ml" : "50ml");

  const [selectedSize, setSelectedSize] = useState<ProductSize>(initialSize);

  const isWished = wishlistIds.includes(product.id);
  const price = selectedSize === "50ml" ? product.price_50ml : product.price_100ml;
  const stock = selectedSize === "50ml" ? product.stock_50ml : product.stock_100ml;

  const genderStyle = OLFACTORY_PILL_STYLES[product.gender] || {
    bg: "#1d1d22",
    fg: "#f7f5f0",
    border: "rgba(255,255,255,0.2)",
  };

  return (
    <article className={styles.card}>
      <div className={styles.mediaWrap}>
        <Link href={`/parfums/${product.slug}`} className={styles.imageLink}>
          <Image
            src={product.image_url}
            alt={`${product.name} — ${product.inspired_by}`}
            width={500}
            height={500}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={styles.image}
          />
        </Link>

        <div className={styles.topBadges}>
          <span className={styles.codeBadge}>{product.code}</span>
          {product.is_bestseller && <span className={styles.flagBadge}>{t.product.bestseller}</span>}
          {!product.is_bestseller && product.is_new && (
            <span className={styles.flagBadge}>{t.product.newBadge}</span>
          )}
        </div>

        <button
          type="button"
          className={`${styles.wishBtn} ${isWished ? styles.wishActive : ""}`}
          aria-label={
            isWished
              ? locale === "fr"
                ? `Retirer ${product.name} des favoris`
                : `Remove ${product.name} from favorites`
              : locale === "fr"
              ? `Ajouter ${product.name} aux favoris`
              : `Save ${product.name} to favorites`
          }
          aria-pressed={isWished}
          onClick={() => toggleWishlist(product)}
        >
          <Heart size={15} fill={isWished ? "currentColor" : "none"} />
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.pills}>
          <span
            className={styles.pill}
            style={{
              backgroundColor: genderStyle.bg,
              color: genderStyle.fg,
              borderColor: genderStyle.border,
            }}
          >
            {translateGender(product.gender, locale)}
          </span>
          {product.accords.slice(0, 3).map((accord) => {
            const st = OLFACTORY_PILL_STYLES[accord] || {
              bg: "rgba(255,255,255,0.08)",
              fg: "#ddd8cf",
              border: "rgba(255,255,255,0.18)",
            };
            return (
              <span
                key={accord}
                className={styles.pill}
                style={{ backgroundColor: st.bg, color: st.fg, borderColor: st.border }}
              >
                {translateAccord(accord, locale)}
              </span>
            );
          })}
        </div>

        <div className={styles.titleGroup}>
          <Link href={`/parfums/${product.slug}`} className={styles.title}>
            {product.name}
          </Link>
          <p className={styles.inspired}>
            {t.product.inspiredBy} <strong>{product.inspired_by}</strong>{" "}
            <span className={styles.inspiredBrand}>· {product.inspired_brand}</span>
          </p>
        </div>

        <div className={styles.sizeRow} role="group" aria-label={`${t.product.sizeLabel} ${product.name}`}>
          <button
            type="button"
            className={`${styles.sizeBtn} ${selectedSize === "50ml" ? styles.sizeBtnActive : ""}`}
            aria-pressed={selectedSize === "50ml"}
            onClick={() => setSelectedSize("50ml")}
          >
            <span className={styles.sizeLabel}>50 ml</span>
            <span className={styles.sizePrice}>{formatTnd(product.price_50ml, locale)}</span>
          </button>
          <button
            type="button"
            className={`${styles.sizeBtn} ${selectedSize === "100ml" ? styles.sizeBtnActive : ""}`}
            aria-pressed={selectedSize === "100ml"}
            onClick={() => setSelectedSize("100ml")}
          >
            <span className={styles.sizeLabel}>100 ml</span>
            <span className={styles.sizePrice}>{formatTnd(product.price_100ml, locale)}</span>
          </button>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.priceMain}>{formatTnd(price, locale)}</span>
          <span
            className={`${styles.stockBadge} ${
              stock === 0 ? styles.stockOut : stock <= 5 ? styles.stockLow : styles.stockOk
            }`}
          >
            {stock === 0
              ? t.product.outOfStock
              : stock <= 5
              ? t.product.lowStock.replace("{n}", String(stock))
              : t.product.inStock}
          </span>
        </div>

        <button
          type="button"
          id={`add-card-${product.code.toLowerCase()}`}
          disabled={stock === 0}
          className={`btn btn-outline ${styles.addBtn}`}
          onClick={() => addToCart(product, selectedSize, 1, false)}
        >
          <ShoppingBag size={14} aria-hidden="true" />
          <span>{stock === 0 ? t.product.outOfStock : t.product.addToCart}</span>
        </button>
      </div>
    </article>
  );
}
