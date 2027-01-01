"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Banknote, Check, Gift, MapPin, Minus, PackageCheck, Sparkles, Truck } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { Gender, Product } from "@/lib/types";
import styles from "./Home.module.css";

interface HomeClientProps {
  products: Product[];
}

export function HomeClient({ products }: HomeClientProps) {
  const { locale, t } = useStore();
  const [genderFilter, setGenderFilter] = useState<"all" | Gender>("all");

  const displayedProducts = useMemo(() => {
    const filtered =
      genderFilter === "all" ? products : products.filter((p) => p.gender === genderFilter);
    return filtered.slice(0, 8);
  }, [products, genderFilter]);

  const familyCards = [
    {
      key: "boise",
      img: "/images/bottle_woody_amber.jpg",
      titleFr: "Boisés & Oud",
      titleEn: "Woody & Oud",
      descFr: "Santal, cèdre, ambre sec",
      descEn: "Sandalwood, cedar, dry amber",
    },
    {
      key: "frais",
      img: "/images/bottle_citrus_fresh.jpg",
      titleFr: "Frais & Aquatiques",
      titleEn: "Fresh & Aquatic",
      descFr: "Bergamote, néroli, embruns",
      descEn: "Bergamot, neroli, sea salt",
    },
    {
      key: "floral",
      img: "/images/bottle_floral_velvet.jpg",
      titleFr: "Floraux Velours",
      titleEn: "Velvet Florals",
      descFr: "Rose, jasmin, fleur d'oranger",
      descEn: "Rose, jasmine, orange blossom",
    },
    {
      key: "oriental",
      img: "/images/bottle_oriental_saffron.jpg",
      titleFr: "Orientaux & Ambrés",
      titleEn: "Oriental & Amber",
      descFr: "Safran, vanille, fève tonka",
      descEn: "Saffron, vanilla, tonka bean",
    },
  ];

  const comparisonRows =
    locale === "fr"
      ? [
          { label: "Concentration Extrait (25–35%)", overa: true, designer: false, copy: false },
          { label: "Prix accessible en DT (69–145 DT)", overa: true, designer: false, copy: true },
          { label: "Tenue longue durée (10–14h)", overa: true, designer: true, copy: false },
          { label: "Formats 50 ml & 100 ml au choix", overa: true, designer: true, copy: false },
          { label: "Paiement à la livraison (24 gouv.)", overa: true, designer: false, copy: true },
          { label: "Quiz olfactif personnalisé", overa: true, designer: false, copy: false },
        ]
      : [
          { label: "Extrait concentration (25–35%)", overa: true, designer: false, copy: false },
          { label: "Fair Tunisia pricing (69–145 TND)", overa: true, designer: false, copy: true },
          { label: "Long wear longevity (10–14h)", overa: true, designer: true, copy: false },
          { label: "Both 50 ml & 100 ml formats", overa: true, designer: true, copy: false },
          { label: "Cash on Delivery (24 governorates)", overa: true, designer: false, copy: true },
          { label: "Interactive scent quiz", overa: true, designer: false, copy: false },
        ];

  return (
    <>
      {/* 1. Full-Bleed Obsidian Hero */}
      <section className={styles.hero}>
        <Image
          src="/images/hero_overa.jpg"
          alt="Collection OVERA Extraits de Parfum"
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
        />
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <span className="eyebrow">{t.hero.eyebrow}</span>
            <h1 className={styles.heroTitle}>
              {t.hero.titleLine1}
              <br />
              <span className={styles.heroTitleAccent}>{t.hero.titleLine2}</span>
            </h1>
            <p className={styles.heroSub}>{t.hero.subtitle}</p>
            <div className={styles.heroActions}>
              <Link href="/parfums" id="hero-explore-btn" className="btn btn-primary">
                {t.hero.ctaPrimary}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/quiz" id="hero-quiz-btn" className="btn btn-outline">
                <Sparkles size={15} aria-hidden="true" />
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className={styles.heroProofRow}>
            <div>
              <span className={styles.proofVal}>{t.hero.proof1Value}</span>
              <span className={styles.proofLabel}>{t.hero.proof1Label}</span>
            </div>
            <div>
              <span className={styles.proofVal}>{t.hero.proof2Value}</span>
              <span className={styles.proofLabel}>{t.hero.proof2Label}</span>
            </div>
            <div>
              <span className={styles.proofVal}>{t.hero.proof3Value}</span>
              <span className={styles.proofLabel}>{t.hero.proof3Label}</span>
            </div>
            <div>
              <span className={styles.proofVal}>{t.hero.proof4Value}</span>
              <span className={styles.proofLabel}>{t.hero.proof4Label}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tunisia COD & Value Strip */}
      <section className={styles.trustStrip} aria-label="Engagements OVERA">
        <div className={`container ${styles.trustGrid}`}>
          <div className={styles.trustItem}>
            <Banknote size={20} className={styles.trustIcon} aria-hidden="true" />
            <div>
              <p className={styles.trustTitle}>{t.trust.t1Title}</p>
              <p className={styles.trustSub}>{t.trust.t1Sub}</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <PackageCheck size={20} className={styles.trustIcon} aria-hidden="true" />
            <div>
              <p className={styles.trustTitle}>{t.trust.t2Title}</p>
              <p className={styles.trustSub}>{t.trust.t2Sub}</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <Truck size={20} className={styles.trustIcon} aria-hidden="true" />
            <div>
              <p className={styles.trustTitle}>{t.trust.t3Title}</p>
              <p className={styles.trustSub}>{t.trust.t3Sub}</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <Gift size={20} className={styles.trustIcon} aria-hidden="true" />
            <div>
              <p className={styles.trustTitle}>{t.trust.t4Title}</p>
              <p className={styles.trustSub}>{t.trust.t4Sub}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Collection Grid */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <span className="eyebrow">{t.home.collectionEyebrow}</span>
            <h2 className="section-heading">{t.home.collectionTitle}</h2>
          </div>

          <div className={styles.filterTabs} role="tablist" aria-label={t.catalog.filterGender}>
            {(["all", "homme", "femme", "unisexe"] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={genderFilter === g}
                className={`${styles.filterTab} ${genderFilter === g ? styles.filterTabActive : ""}`}
                onClick={() => setGenderFilter(g)}
              >
                {g === "all"
                  ? t.home.filterAll
                  : g === "homme"
                  ? locale === "fr"
                    ? "Homme"
                    : "Men"
                  : g === "femme"
                  ? locale === "fr"
                    ? "Femme"
                    : "Women"
                  : locale === "fr"
                  ? "Unisexe"
                  : "Unisex"}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.productGrid}>
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className={styles.sectionFooter}>
          <Link href="/parfums" className="btn btn-outline">
            {t.home.viewAllCta}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4. Interactive Scent Quiz Spotlight */}
      <section className={`container ${styles.section}`}>
        <div className={styles.quizBand}>
          <div>
            <span className="eyebrow">{t.home.quizEyebrow}</span>
            <h2 className="section-heading" style={{ marginTop: 10 }}>
              {t.home.quizTitle}
            </h2>
            <p className={styles.quizText}>{t.home.quizText}</p>
            <div className={styles.quizStepsPreview}>
              <span className={styles.quizStepChip}>01 · {locale === "fr" ? "Profil" : "Profile"}</span>
              <span className={styles.quizStepChip}>02 · {locale === "fr" ? "Occasion" : "Occasion"}</span>
              <span className={styles.quizStepChip}>03 · {locale === "fr" ? "Famille" : "Family"}</span>
              <span className={styles.quizStepChip}>04 · {locale === "fr" ? "Intensité" : "Intensity"}</span>
            </div>
          </div>

          <Link href="/quiz" id="spotlight-quiz-btn" className="btn btn-champagne">
            <Sparkles size={16} aria-hidden="true" />
            {t.home.quizCta}
          </Link>
        </div>
      </section>

      {/* 5. Craftsmanship Split */}
      <section className={`container ${styles.section}`}>
        <div className={styles.craftGrid}>
          <div className={styles.craftMedia}>
            <Image
              src="/images/editorial_craft.jpg"
              alt="Atelier de formulation OVERA"
              width={800}
              height={600}
              sizes="(max-width: 820px) 100vw, 50vw"
              className={styles.craftImage}
            />
          </div>
          <div className={styles.craftCopy}>
            <span className="eyebrow">{t.home.craftEyebrow}</span>
            <h2 className="section-heading">{t.home.craftTitle}</h2>
            <p className={styles.craftText}>{t.home.craftText}</p>
            <div className={styles.pillars}>
              <div className={styles.pillarRow}>
                <span className={styles.pillarNum}>01</span>
                <div>
                  <h3 className={styles.pillarTitle}>{t.home.craftP1Title}</h3>
                  <p className={styles.pillarSub}>{t.home.craftP1Sub}</p>
                </div>
              </div>
              <div className={styles.pillarRow}>
                <span className={styles.pillarNum}>02</span>
                <div>
                  <h3 className={styles.pillarTitle}>{t.home.craftP2Title}</h3>
                  <p className={styles.pillarSub}>{t.home.craftP2Sub}</p>
                </div>
              </div>
              <div className={styles.pillarRow}>
                <span className={styles.pillarNum}>03</span>
                <div>
                  <h3 className={styles.pillarTitle}>{t.home.craftP3Title}</h3>
                  <p className={styles.pillarSub}>{t.home.craftP3Sub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Olfactory Families */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <span className="eyebrow">{t.home.familiesEyebrow}</span>
            <h2 className="section-heading">{t.home.familiesTitle}</h2>
          </div>
        </div>

        <div className={styles.familyGrid}>
          {familyCards.map((fc) => (
            <Link key={fc.key} href={`/parfums?family=${fc.key}`} className={styles.familyCard}>
              <Image
                src={fc.img}
                alt={locale === "fr" ? fc.titleFr : fc.titleEn}
                width={500}
                height={525}
                sizes="(max-width: 640px) 50vw, 25vw"
                className={styles.familyImg}
              />
              <div className={styles.familyScrim} aria-hidden="true" />
              <div className={styles.familyBody}>
                <h3 className={styles.familyName}>{locale === "fr" ? fc.titleFr : fc.titleEn}</h3>
                <p className={styles.familyDesc}>{locale === "fr" ? fc.descFr : fc.descEn}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Comparison Table */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <span className="eyebrow">{t.home.compareEyebrow}</span>
            <h2 className="section-heading">{t.home.compareTitle}</h2>
          </div>
        </div>

        <div className={styles.compareCard}>
          <table className={styles.compareTable}>
            <thead>
              <tr>
                <th>{t.home.compareColFeature}</th>
                <th className={styles.compareColHighlight}>{t.home.compareColOvera}</th>
                <th>{t.home.compareColDesigner}</th>
                <th>{t.home.compareColCopy}</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td className={styles.compareColHighlight}>
                    {row.overa ? (
                      <Check size={17} style={{ marginInline: "auto" }} aria-label="Oui" />
                    ) : (
                      <Minus size={15} style={{ marginInline: "auto", opacity: 0.45 }} aria-label="Non" />
                    )}
                  </td>
                  <td>
                    {row.designer ? (
                      <Check size={16} color="var(--text-secondary)" style={{ marginInline: "auto" }} aria-label="Oui" />
                    ) : (
                      <Minus size={15} color="var(--text-muted)" style={{ marginInline: "auto", opacity: 0.45 }} aria-label="Non" />
                    )}
                  </td>
                  <td>
                    {row.copy ? (
                      <Check size={16} color="var(--text-secondary)" style={{ marginInline: "auto" }} aria-label="Oui" />
                    ) : (
                      <Minus size={15} color="var(--text-muted)" style={{ marginInline: "auto", opacity: 0.45 }} aria-label="Non" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. Boutique Tunis — Coming Soon */}
      <section className={`container ${styles.section}`}>
        <div className={styles.boutiqueCard}>
          <span className={styles.boutiqueBadge}>
            <MapPin size={12} style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} aria-hidden="true" />
            {t.home.boutiqueBadge}
          </span>
          <span className="eyebrow">{t.home.boutiqueEyebrow}</span>
          <h2 className="section-heading">{t.home.boutiqueTitle}</h2>
          <p className={styles.boutiqueText}>{t.home.boutiqueText}</p>
          <Link href="/parfums" className="btn btn-outline" style={{ marginTop: 6 }}>
            {t.home.boutiqueCta}
          </Link>
        </div>
      </section>
    </>
  );
}
