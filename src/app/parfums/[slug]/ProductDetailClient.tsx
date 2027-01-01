"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Gift, Heart, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { OLFACTORY_PILL_STYLES } from "@/lib/constants";
import { formatTnd, translateAccord, translateGender, translateOccasion } from "@/lib/i18n";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { Product, ProductSize } from "@/lib/types";
import styles from "./ProductDetail.module.css";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const { locale, t, addToCart, wishlistIds, toggleWishlist } = useStore();
  const initialSize: ProductSize =
    product.stock_50ml > 0 ? "50ml" : product.stock_100ml > 0 ? "100ml" : "50ml";

  const [size, setSize] = useState<ProductSize>(initialSize);
  const [qty, setQty] = useState(1);
  const [gift, setGift] = useState(false);

  const isWished = wishlistIds.includes(product.id);
  const price = size === "50ml" ? product.price_50ml : product.price_100ml;
  const stock = size === "50ml" ? product.stock_50ml : product.stock_100ml;

  const topNotes = locale === "fr" ? product.notes_top_fr : product.notes_top_en;
  const heartNotes = locale === "fr" ? product.notes_heart_fr : product.notes_heart_en;
  const baseNotes = locale === "fr" ? product.notes_base_fr : product.notes_base_en;
  const description = locale === "fr" ? product.description_fr : product.description_en;

  const handleSizeChange = (next: ProductSize) => {
    setSize(next);
    const maxStock = next === "50ml" ? product.stock_50ml : product.stock_100ml;
    if (maxStock > 0 && qty > maxStock) setQty(maxStock);
    else if (qty < 1) setQty(1);
  };

  const renderStockText = (count: number) => {
    if (count === 0) return t.product.outOfStock;
    if (count <= 5) return t.product.lowStock.replace("{n}", String(count));
    return `${t.product.inStock} (${count})`;
  };

  const genderStyle = OLFACTORY_PILL_STYLES[product.gender] || {
    bg: "#1d1d22",
    fg: "#f7f5f0",
    border: "rgba(255,255,255,0.2)",
  };

  return (
    <div className={`container ${styles.wrap}`}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">{locale === "fr" ? "Accueil" : "Home"}</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <Link href="/parfums">{t.nav.catalog}</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <span style={{ color: "var(--text-primary)" }}>{product.name}</span>
      </nav>

      <div className={styles.grid}>
        {/* Left: Studio Image + Metrics */}
        <div className={styles.mediaCol}>
          <div className={styles.imageFrame}>
            <Image
              src={product.image_url}
              alt={`${product.name} — ${product.inspired_by}`}
              width={900}
              height={900}
              priority
              sizes="(max-width: 960px) 100vw, 48vw"
              className={styles.image}
            />
          </div>

          <div className={styles.specCards}>
            <div className={styles.specCard}>
              <span className={styles.specVal}>{product.concentration_pct}%</span>
              <span className={styles.specLabel}>{t.product.concentrationLabel}</span>
            </div>
            <div className={styles.specCard}>
              <span className={styles.specVal}>
                {product.longevity_hours}
                {t.product.hoursUnit}
              </span>
              <span className={styles.specLabel}>{t.product.longevityLabel}</span>
            </div>
            <div className={styles.specCard}>
              <span className={styles.specVal}>{product.intensity}/5</span>
              <span className={styles.specLabel}>{t.product.intensityLabel}</span>
            </div>
          </div>
        </div>

        {/* Right: Info, Size Picker & Pyramid */}
        <div className={styles.infoCol}>
          <div className={styles.topMeta}>
            <span className={styles.codeBadge}>{product.code}</span>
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
            {product.accords.map((accord) => {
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

          <div>
            <h1 className={styles.title}>{product.name}</h1>
            <p className={styles.inspiredLine} style={{ marginTop: 8 }}>
              {t.product.inspiredBy} <strong>{product.inspired_by}</strong> — {product.inspired_brand}
            </p>
          </div>

          <p className={styles.description}>{description}</p>

          <div>
            <span className={styles.sectionLabel}>{t.product.sizeLabel}</span>
            <div className={styles.sizeGrid} role="radiogroup" aria-label={t.product.sizeLabel}>
              <button
                type="button"
                id="pdp-size-50ml"
                role="radio"
                aria-checked={size === "50ml"}
                className={`${styles.sizeCard} ${size === "50ml" ? styles.sizeCardActive : ""}`}
                onClick={() => handleSizeChange("50ml")}
              >
                <div className={styles.sizeCardTop}>
                  <span className={styles.sizeName}>50 ml</span>
                  <span className={styles.sizePrice}>{formatTnd(product.price_50ml, locale)}</span>
                </div>
                <span
                  className={`${styles.sizeStock} ${
                    product.stock_50ml === 0 ? styles.out : product.stock_50ml <= 5 ? styles.low : styles.ok
                  }`}
                >
                  {renderStockText(product.stock_50ml)}
                </span>
              </button>

              <button
                type="button"
                id="pdp-size-100ml"
                role="radio"
                aria-checked={size === "100ml"}
                className={`${styles.sizeCard} ${size === "100ml" ? styles.sizeCardActive : ""}`}
                onClick={() => handleSizeChange("100ml")}
              >
                <div className={styles.sizeCardTop}>
                  <span className={styles.sizeName}>100 ml</span>
                  <span className={styles.sizePrice}>{formatTnd(product.price_100ml, locale)}</span>
                </div>
                <span
                  className={`${styles.sizeStock} ${
                    product.stock_100ml === 0 ? styles.out : product.stock_100ml <= 5 ? styles.low : styles.ok
                  }`}
                >
                  {renderStockText(product.stock_100ml)}
                </span>
              </button>
            </div>
          </div>

          <label className={styles.giftBox}>
            <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
            <Gift size={16} color="var(--accent-champagne)" aria-hidden="true" />
            <span>{t.product.giftLabel}</span>
          </label>

          <div className={styles.ctaRow}>
            <div className={styles.qtyBox}>
              <button
                type="button"
                className={styles.qtyBtn}
                aria-label="Diminuer"
                disabled={qty <= 1 || stock === 0}
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                <Minus size={15} />
              </button>
              <span className={styles.qtyVal}>{qty}</span>
              <button
                type="button"
                className={styles.qtyBtn}
                aria-label="Augmenter"
                disabled={qty >= stock || stock === 0}
                onClick={() => setQty(Math.min(stock, qty + 1))}
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              id="pdp-add-to-cart"
              disabled={stock === 0}
              className="btn btn-primary"
              onClick={() => addToCart(product, size, qty, gift)}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              {stock === 0
                ? t.product.outOfStock
                : `${t.product.addToCart} — ${formatTnd(price * qty + (gift ? 5 * qty : 0), locale)}`}
            </button>

            <button
              type="button"
              className={`${styles.wishBtn} ${isWished ? styles.wishBtnActive : ""}`}
              aria-label={t.nav.wishlist}
              onClick={() => toggleWishlist(product)}
            >
              <Heart size={18} fill={isWished ? "currentColor" : "none"} />
            </button>
          </div>

          <div className={styles.reassurance}>
            <Truck size={17} color="var(--accent-champagne)" style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>{t.product.deliveryNote}</span>
          </div>

          {/* Olfactory Pyramid */}
          <div className={styles.pyramidCard}>
            <h2 className={styles.pyramidTitle}>{t.product.pyramidTitle}</h2>
            <div>
              <div className={styles.noteRow}>
                <span className={styles.noteTier}>{t.product.topNotes}</span>
                <span className={styles.noteList}>{topNotes.join(" · ")}</span>
              </div>
              <div className={styles.noteRow}>
                <span className={styles.noteTier}>{t.product.heartNotes}</span>
                <span className={styles.noteList}>{heartNotes.join(" · ")}</span>
              </div>
              <div className={styles.noteRow}>
                <span className={styles.noteTier}>{t.product.baseNotes}</span>
                <span className={styles.noteList}>{baseNotes.join(" · ")}</span>
              </div>
            </div>

            <div className={styles.meterRow}>
              <span className={styles.noteTier}>{t.product.intensityLabel}</span>
              <div className={styles.meterBars} aria-label={`${product.intensity} / 5`}>
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <span
                    key={lvl}
                    className={`${styles.meterBar} ${lvl <= product.intensity ? styles.meterBarActive : ""}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className={styles.sectionLabel}>{t.product.occasionsLabel}</span>
              <div className={styles.occasions}>
                {product.occasions.map((occ) => (
                  <span key={occ} className={styles.occChip}>
                    {translateOccasion(occ, locale)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className={styles.relatedSection}>
          <h2 className="section-heading">{t.product.relatedTitle}</h2>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Buy Bar */}
      <div className={styles.mobileStickyBar}>
        <div className={styles.stickyMeta}>
          <span className={styles.stickySize}>
            {product.name} · {size === "50ml" ? "50 ml" : "100 ml"}
          </span>
          <span className={styles.stickyPrice}>{formatTnd(price * qty, locale)}</span>
        </div>
        <button
          type="button"
          disabled={stock === 0}
          className="btn btn-primary btn-sm"
          onClick={() => addToCart(product, size, qty, gift)}
        >
          <ShoppingBag size={14} aria-hidden="true" />
          {stock === 0 ? t.product.outOfStock : t.product.addToCart}
        </button>
      </div>
    </div>
  );
}
