"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Banknote, CheckCircle2, ShoppingBag } from "lucide-react";
import { TUNISIAN_GOVERNORATES } from "@/lib/constants";
import { formatTnd } from "@/lib/i18n";
import { useStore } from "@/components/StoreProvider";
import type { Order } from "@/lib/types";
import styles from "./Checkout.module.css";

export function CheckoutClient() {
  const {
    locale,
    t,
    cartItems,
    hydratedCart,
    cartSubtotal,
    cartGiftFee,
    cartDeliveryFee,
    cartTotal,
    clearCart,
    isHydratingCart,
  } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (confirmedOrder) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.centeredState}>
          <CheckCircle2 size={46} color="var(--accent-champagne)" aria-hidden="true" />
          <span className="eyebrow">{t.checkout.successEyebrow}</span>
          <h1 className="section-heading">{t.checkout.successTitle}</h1>
          <p className={styles.subtitle}>{t.checkout.successSub}</p>

          <div className={styles.orderRefBox}>
            <span className={styles.orderRefLabel}>{t.checkout.orderRefLabel}</span>
            <span className={styles.orderRefCode} id="order-confirmation-code">
              {confirmedOrder.order_code}
            </span>
          </div>

          <div className={styles.confirmMeta}>
            <p>
              <strong>{confirmedOrder.customer_name}</strong> · {confirmedOrder.customer_phone}
            </p>
            <p>
              {confirmedOrder.address}, {confirmedOrder.city}, {confirmedOrder.governorate}
            </p>
            <p style={{ marginTop: 8, color: "var(--accent-champagne)", fontWeight: 600 }}>
              {locale === "fr" ? "Total à payer à la livraison" : "Total due on delivery"}:{" "}
              {formatTnd(confirmedOrder.total, locale)}
            </p>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
            <Link href="/" className="btn btn-primary">
              {t.checkout.backHome}
            </Link>
            <Link href="/parfums" className="btn btn-outline">
              {t.checkout.continueShop}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.centeredState}>
          <ShoppingBag size={38} color="var(--accent-champagne)" aria-hidden="true" />
          <h1 className="section-heading">{t.checkout.emptyTitle}</h1>
          <p className={styles.subtitle}>{t.checkout.emptySub}</p>
          <Link href="/parfums" className="btn btn-primary">
            {t.checkout.emptyCta}
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          governorate,
          city,
          address,
          note,
          items: cartItems,
        }),
      });

      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(
          data.error ||
            (locale === "fr"
              ? "Impossible de valider la commande."
              : "Could not place your order.")
        );
        return;
      }

      clearCart();
      setConfirmedOrder(data.order);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(
        locale === "fr"
          ? "Erreur réseau. Veuillez réessayer."
          : "Network error. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <span className="eyebrow">{t.checkout.eyebrow}</span>
        <h1 className="section-heading">{t.checkout.title}</h1>
        <p className={styles.subtitle}>{t.checkout.subtitle}</p>
      </div>

      <div className={styles.layout}>
        <form className={styles.card} onSubmit={handleSubmit}>
          <h2 className={styles.cardTitle}>{t.checkout.sectionContact}</h2>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label htmlFor="checkout-name" className={styles.label}>
                {t.checkout.nameLabel}
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.checkout.namePlaceholder}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="checkout-phone" className={styles.label}>
                {t.checkout.phoneLabel}
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.checkout.phonePlaceholder}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="checkout-gov" className={styles.label}>
                {t.checkout.govLabel}
              </label>
              <select
                id="checkout-gov"
                required
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className={styles.select}
              >
                <option value="">{t.checkout.govPlaceholder}</option>
                {TUNISIAN_GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="checkout-city" className={styles.label}>
                {t.checkout.cityLabel}
              </label>
              <input
                id="checkout-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t.checkout.cityPlaceholder}
                className={styles.input}
              />
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="checkout-address" className={styles.label}>
                {t.checkout.addressLabel}
              </label>
              <input
                id="checkout-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t.checkout.addressPlaceholder}
                className={styles.input}
              />
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="checkout-note" className={styles.label}>
                {t.checkout.noteLabel}
              </label>
              <textarea
                id="checkout-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.checkout.notePlaceholder}
                className={styles.textarea}
              />
            </div>
          </div>

          <div className={styles.paymentCard}>
            <Banknote size={22} color="var(--accent-champagne)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <div>
              <p className={styles.paymentTitle}>{t.checkout.paymentCodTitle}</p>
              <p className={styles.paymentSub}>{t.checkout.paymentCodSub}</p>
            </div>
          </div>

          {error && (
            <div className={styles.errorBox} role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            id="checkout-submit-btn"
            disabled={submitting || (isHydratingCart && hydratedCart.length === 0)}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 20 }}
          >
            {submitting ? t.checkout.submitting : `${t.checkout.submitCta} — ${formatTnd(cartTotal, locale)}`}
          </button>
        </form>

        <aside className={styles.card}>
          <h2 className={styles.cardTitle}>{t.checkout.summaryTitle}</h2>
          <div className={styles.summaryList}>
            {hydratedCart.map((item) => (
              <div key={`${item.product.id}-${item.size}`} className={styles.summaryItem}>
                <Image
                  src={item.product.image_url}
                  alt={item.product.name}
                  width={56}
                  height={56}
                  className={styles.thumb}
                />
                <div>
                  <p className={styles.itemTitle}>{item.product.name}</p>
                  <p className={styles.itemMeta}>
                    {item.size === "50ml" ? "50 ml" : "100 ml"} × {item.qty}
                    {item.gift ? ` · ${t.cart.giftWrap}` : ""}
                  </p>
                </div>
                <span className={styles.itemPrice}>
                  {formatTnd(item.lineTotal + item.giftTotal, locale)}
                </span>
              </div>
            ))}
          </div>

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
            <span>{cartDeliveryFee === 0 ? t.cart.free : formatTnd(cartDeliveryFee, locale)}</span>
          </div>
          <div className={styles.sumTotal}>
            <span>{t.cart.totalEstimate}</span>
            <span style={{ color: "var(--accent-champagne)" }}>
              {formatTnd(cartTotal, locale)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
