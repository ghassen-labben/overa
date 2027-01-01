"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { formatTnd } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";
import styles from "./SearchModal.module.css";

export function SearchModal() {
  const { locale, t, isSearchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSearchOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, setSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { products: Product[] };
        setResults(data.products.slice(0, 8));
      } catch {
        // Ignore aborts
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label={t.nav.search}>
        <div className={styles.inputBar}>
          <Search size={18} color="var(--accent-champagne)" aria-hidden="true" />
          <input
            ref={inputRef}
            id="global-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            className={styles.input}
          />
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={t.nav.close}
            onClick={() => setSearchOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className={styles.results}>
          {loading && results.length === 0 ? (
            <p className={styles.hint}>
              {locale === "fr" ? "Recherche..." : "Searching..."}
            </p>
          ) : results.length === 0 ? (
            <p className={styles.hint}>{t.catalog.noResults}</p>
          ) : (
            results.map((p) => (
              <Link
                key={p.id}
                href={`/parfums/${p.slug}`}
                className={styles.resultRow}
                onClick={() => setSearchOpen(false)}
              >
                <Image
                  src={p.image_url}
                  alt={p.name}
                  width={56}
                  height={56}
                  className={styles.thumb}
                />
                <div>
                  <p className={styles.name}>
                    {p.code} · {p.name}
                  </p>
                  <p className={styles.sub}>
                    {t.product.inspiredBy} {p.inspired_by} ({p.inspired_brand})
                  </p>
                </div>
                <div className={styles.prices}>
                  <div>50 ml: {formatTnd(p.price_50ml, locale)}</div>
                  <div>100 ml: {formatTnd(p.price_100ml, locale)}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
