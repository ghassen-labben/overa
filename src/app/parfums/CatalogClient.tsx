"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import { translateFamily, translateGender } from "@/lib/i18n";
import type { Gender, Product, ScentFamily } from "@/lib/types";
import styles from "./Catalog.module.css";

interface CatalogClientProps {
  initialProducts: Product[];
  initialGender: string;
  initialFamily: string;
  initialQuery: string;
  initialSort: string;
  initialSize: string;
}

export function CatalogClient({
  initialProducts,
  initialGender,
  initialFamily,
  initialQuery,
  initialSort,
  initialSize,
}: CatalogClientProps) {
  const router = useRouter();
  const { locale, t } = useStore();

  const [query, setQuery] = useState(initialQuery);
  const [gender, setGender] = useState(initialGender);
  const [family, setFamily] = useState(initialFamily);
  const [size, setSize] = useState(initialSize);
  const [sort, setSort] = useState(initialSort || "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const syncUrl = (next: { q?: string; gender?: string; family?: string; size?: string; sort?: string }) => {
    const params = new URLSearchParams();
    const qVal = next.q ?? query;
    const gVal = next.gender ?? gender;
    const fVal = next.family ?? family;
    const sVal = next.size ?? size;
    const sortVal = next.sort ?? sort;
    if (qVal.trim()) params.set("q", qVal.trim());
    if (gVal) params.set("gender", gVal);
    if (fVal) params.set("family", fVal);
    if (sVal) params.set("size", sVal);
    if (sortVal && sortVal !== "featured") params.set("sort", sortVal);
    const qs = params.toString();
    router.replace(qs ? `/parfums?${qs}` : "/parfums", { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (gender && p.gender !== gender) return false;
      if (family && p.family !== family) return false;
      if (size === "50ml" && p.stock_50ml <= 0) return false;
      if (size === "100ml" && p.stock_100ml <= 0) return false;
      if (q) {
        const hay = [
          p.name,
          p.code,
          p.inspired_by,
          p.inspired_brand,
          ...p.accords,
          ...p.notes_top_fr,
          ...p.notes_heart_fr,
          ...p.notes_base_fr,
          ...p.notes_top_en,
          ...p.notes_heart_en,
          ...p.notes_base_en,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === "price_asc") sorted.sort((a, b) => a.price_50ml - b.price_50ml);
    else if (sort === "price_desc") sorted.sort((a, b) => b.price_50ml - a.price_50ml);
    else if (sort === "newest") sorted.sort((a, b) => Number(b.is_new) - Number(a.is_new) || b.id - a.id);
    else sorted.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller) || a.id - b.id);

    return sorted;
  }, [initialProducts, query, gender, family, size, sort]);

  const hasFilters = Boolean(query.trim() || gender || family || size || sort !== "featured");

  const resetAll = () => {
    setQuery("");
    setGender("");
    setFamily("");
    setSize("");
    setSort("featured");
    router.replace("/parfums", { scroll: false });
  };

  const genders: Gender[] = ["homme", "femme", "unisexe"];
  const families: ScentFamily[] = ["boise", "frais", "floral", "oriental", "epice"];

  return (
    <>
      <section className={styles.pageHeader}>
        <div className={`container ${styles.headerInner}`}>
          <span className="eyebrow">{t.catalog.eyebrow}</span>
          <h1 className="section-heading">{t.catalog.title}</h1>
          <p className={styles.subtitle}>{t.catalog.subtitle}</p>
        </div>
      </section>

      <section className="container">
        <div className={styles.controlsWrap}>
          <div className={styles.topRow}>
            <div className={styles.searchWrap}>
              <Search size={17} color="var(--text-muted)" aria-hidden="true" />
              <input
                type="search"
                id="catalog-search-input"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  syncUrl({ q: val });
                }}
                placeholder={t.catalog.searchPlaceholder}
                className={styles.searchInput}
              />
            </div>

            <button
              type="button"
              className={`btn btn-ghost btn-sm ${styles.mobileFilterToggle}`}
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              {t.catalog.filtersBtn}
            </button>

            <select
              aria-label={t.catalog.filterSort}
              value={sort}
              onChange={(e) => {
                const val = e.target.value;
                setSort(val);
                syncUrl({ sort: val });
              }}
              className={styles.select}
            >
              <option value="featured">{t.catalog.sortFeatured}</option>
              <option value="price_asc">{t.catalog.sortPriceAsc}</option>
              <option value="price_desc">{t.catalog.sortPriceDesc}</option>
              <option value="newest">{t.catalog.sortNewest}</option>
            </select>
          </div>

          <div className={`${styles.filterBar} ${filtersOpen ? styles.filterBarOpen : ""}`}>
            <div className={styles.filterGroups}>
              <div className={styles.filterGroup}>
                <span className={styles.groupLabel}>{t.catalog.filterGender}:</span>
                <button
                  type="button"
                  className={`${styles.chip} ${gender === "" ? styles.chipActive : ""}`}
                  onClick={() => {
                    setGender("");
                    syncUrl({ gender: "" });
                  }}
                >
                  {t.catalog.allGenderOption}
                </button>
                {genders.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`${styles.chip} ${gender === g ? styles.chipActive : ""}`}
                    onClick={() => {
                      const next = gender === g ? "" : g;
                      setGender(next);
                      syncUrl({ gender: next });
                    }}
                  >
                    {translateGender(g, locale)}
                  </button>
                ))}
              </div>

              <div className={styles.filterGroup}>
                <span className={styles.groupLabel}>{t.catalog.filterFamily}:</span>
                <button
                  type="button"
                  className={`${styles.chip} ${family === "" ? styles.chipActive : ""}`}
                  onClick={() => {
                    setFamily("");
                    syncUrl({ family: "" });
                  }}
                >
                  {t.catalog.allOption}
                </button>
                {families.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`${styles.chip} ${family === f ? styles.chipActive : ""}`}
                    onClick={() => {
                      const next = family === f ? "" : f;
                      setFamily(next);
                      syncUrl({ family: next });
                    }}
                  >
                    {translateFamily(f, locale)}
                  </button>
                ))}
              </div>

              <div className={styles.filterGroup}>
                <span className={styles.groupLabel}>{t.catalog.filterSize}:</span>
                {(["50ml", "100ml"] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`${styles.chip} ${size === sz ? styles.chipActive : ""}`}
                    onClick={() => {
                      const next = size === sz ? "" : sz;
                      setSize(next);
                      syncUrl({ size: next });
                    }}
                  >
                    {sz === "50ml" ? "50 ml" : "100 ml"}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.resultMeta}>
              <span>{t.catalog.resultsCount.replace("{n}", String(filtered.length))}</span>
              {hasFilters && (
                <button type="button" className={styles.resetLink} onClick={resetAll}>
                  {t.catalog.resetFilters}
                </button>
              )}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <p style={{ color: "var(--text-secondary)" }}>{t.catalog.noResults}</p>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetAll}>
              {t.catalog.resetFilters}
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                defaultSize={size === "100ml" ? "100ml" : size === "50ml" ? "50ml" : undefined}
              />
            ))}
          </div>
        )}

        <div className={styles.quizCta}>
          <div>
            <h2 className={styles.quizCtaTitle}>{t.catalog.quizBannerTitle}</h2>
            <p className={styles.quizCtaSub}>{t.catalog.quizBannerSub}</p>
          </div>
          <Link href="/quiz" className="btn btn-champagne">
            <Sparkles size={15} aria-hidden="true" />
            {t.catalog.quizBannerCta}
          </Link>
        </div>
      </section>
    </>
  );
}
