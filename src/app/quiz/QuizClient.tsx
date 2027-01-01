"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, RotateCcw, ShoppingBag, Sparkles } from "lucide-react";
import { formatTnd } from "@/lib/i18n";
import { scoreQuizMatches } from "@/lib/quiz";
import { useStore } from "@/components/StoreProvider";
import type { Gender, Occasion, Product, ProductSize, QuizAnswers, ScentFamily } from "@/lib/types";
import styles from "./Quiz.module.css";

interface QuizClientProps {
  products: Product[];
}

export function QuizClient({ products }: QuizClientProps) {
  const { locale, t, addToCart } = useStore();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<number, ProductSize>>({});

  const completed =
    step === 5 &&
    Boolean(answers.gender) &&
    Boolean(answers.occasion) &&
    Boolean(answers.family) &&
    Boolean(answers.intensity);

  const recommendations = useMemo(() => {
    if (!completed) return [];
    return scoreQuizMatches(products, answers as QuizAnswers);
  }, [completed, products, answers]);

  const genderOpts: Array<{ value: Gender | "all"; labelFr: string; labelEn: string; subFr: string; subEn: string }> = [
    { value: "homme", labelFr: "Homme", labelEn: "Men", subFr: "Boisés, frais ou épicés affirmés", subEn: "Crisp woods, citrus or bold spice" },
    { value: "femme", labelFr: "Femme", labelEn: "Women", subFr: "Floraux, vanillés et ambrés lumineux", subEn: "Radiant florals, vanilla & amber" },
    { value: "unisexe", labelFr: "Unisexe", labelEn: "Unisex", subFr: "Signatures modernes et partagées", subEn: "Modern shared signatures" },
    { value: "all", labelFr: t.quiz.optAll, labelEn: t.quiz.optAll, subFr: "Ouvert à toute la collection", subEn: "Open to every creation" },
  ];

  const occasionOpts: Array<{ value: Occasion; labelFr: string; labelEn: string; subFr: string; subEn: string }> = [
    { value: "quotidien", labelFr: "Quotidien", labelEn: "Everyday", subFr: "Signature polyvalente facile à porter", subEn: "Effortless daily signature" },
    { value: "soiree", labelFr: "Soirée", labelEn: "Evening", subFr: "Présence magnétique après le coucher du soleil", subEn: "Magnetic after-dark trail" },
    { value: "bureau", labelFr: "Bureau", labelEn: "Office", subFr: "Propre, élégant et professionnel", subEn: "Clean, poised & refined" },
    { value: "ete", labelFr: "Été / Chaleur", labelEn: "Summer / Heat", subFr: "Fraîcheur adaptée au climat tunisien", subEn: "Airy freshness for warm Tunisian days" },
  ];

  const familyOpts: Array<{ value: ScentFamily | "surprise"; labelFr: string; labelEn: string; subFr: string; subEn: string }> = [
    { value: "boise", labelFr: "Boisé", labelEn: "Woody", subFr: "Cèdre, santal, bouleau fumé", subEn: "Cedar, sandalwood, smoked birch" },
    { value: "frais", labelFr: "Frais & Aquatique", labelEn: "Fresh & Aquatic", subFr: "Bergamote, néroli, notes marines", subEn: "Bergamot, neroli, sea salt" },
    { value: "floral", labelFr: "Floral", labelEn: "Floral", subFr: "Fleur d'oranger, rose, jasmin", subEn: "Orange blossom, rose, jasmine" },
    { value: "oriental", labelFr: "Oriental & Ambré", labelEn: "Oriental & Amber", subFr: "Safran, vanille, ambre gris", subEn: "Saffron, vanilla, ambergris" },
    { value: "epice", labelFr: "Épicé", labelEn: "Spicy", subFr: "Cardamome, poivre, café noir", subEn: "Cardamom, pepper, dark coffee" },
    { value: "surprise", labelFr: t.quiz.optSurprise, labelEn: t.quiz.optSurprise, subFr: "Nos best-sellers selon votre profil", subEn: "Let our bestsellers guide you" },
  ];

  const intensityOpts: Array<{ value: QuizAnswers["intensity"]; label: string; sub: string }> = [
    { value: "soft", label: t.quiz.intSoft, sub: t.quiz.intSoftSub },
    { value: "balanced", label: t.quiz.intBalanced, sub: t.quiz.intBalancedSub },
    { value: "intense", label: t.quiz.intIntense, sub: t.quiz.intIntenseSub },
  ];

  const restart = () => {
    setAnswers({});
    setStep(1);
    setSelectedSizes({});
  };

  return (
    <div className={`container ${styles.page}`}>
      {!completed ? (
        <div className={styles.shell}>
          <div className={styles.header}>
            <span className="eyebrow">{t.quiz.eyebrow}</span>
            <h1 className="section-heading">{t.quiz.title}</h1>
            <p className={styles.subtitle}>{t.quiz.subtitle}</p>
          </div>

          <div className={styles.progressMeta}>
            <span>
              {t.quiz.stepLabel.replace("{current}", String(step)).replace("{total}", "4")}
            </span>
            <span>{Math.round((step / 4) * 100)}%</span>
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <div className={styles.progressFill} style={{ width: `${(step / 4) * 100}%` }} />
          </div>

          <div className={styles.card}>
            {step === 1 && (
              <>
                <h2 className={styles.questionTitle}>{t.quiz.q1Title}</h2>
                <div className={styles.optionsGrid}>
                  {genderOpts.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      id={`quiz-gender-${opt.value}`}
                      className={styles.optionBtn}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, gender: opt.value }));
                        setStep(2);
                      }}
                    >
                      <span className={styles.optionTitle}>
                        {locale === "fr" ? opt.labelFr : opt.labelEn}
                      </span>
                      <span className={styles.optionSub}>
                        {locale === "fr" ? opt.subFr : opt.subEn}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className={styles.questionTitle}>{t.quiz.q2Title}</h2>
                <div className={styles.optionsGrid}>
                  {occasionOpts.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      id={`quiz-occasion-${opt.value}`}
                      className={styles.optionBtn}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, occasion: opt.value }));
                        setStep(3);
                      }}
                    >
                      <span className={styles.optionTitle}>
                        {locale === "fr" ? opt.labelFr : opt.labelEn}
                      </span>
                      <span className={styles.optionSub}>
                        {locale === "fr" ? opt.subFr : opt.subEn}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className={styles.questionTitle}>{t.quiz.q3Title}</h2>
                <div className={styles.optionsGrid}>
                  {familyOpts.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      id={`quiz-family-${opt.value}`}
                      className={styles.optionBtn}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, family: opt.value }));
                        setStep(4);
                      }}
                    >
                      <span className={styles.optionTitle}>
                        {locale === "fr" ? opt.labelFr : opt.labelEn}
                      </span>
                      <span className={styles.optionSub}>
                        {locale === "fr" ? opt.subFr : opt.subEn}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h2 className={styles.questionTitle}>{t.quiz.q4Title}</h2>
                <div className={`${styles.optionsGrid} ${styles.optionsGridThree}`}>
                  {intensityOpts.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      id={`quiz-intensity-${opt.value}`}
                      className={styles.optionBtn}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, intensity: opt.value }));
                        setStep(5);
                      }}
                    >
                      <span className={styles.optionTitle}>{opt.label}</span>
                      <span className={styles.optionSub}>{opt.sub}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step > 1 && (
              <div className={styles.navRow}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setStep(step - 1)}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  {t.quiz.back}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div className={styles.header}>
            <span className="eyebrow">{t.quiz.resultsEyebrow}</span>
            <h1 className="section-heading">{t.quiz.resultsTitle}</h1>
          </div>

          <div className={styles.resultsGrid}>
            {recommendations.map((rec, idx) => {
              const p = rec.product;
              const defaultSize: ProductSize = p.stock_50ml > 0 ? "50ml" : "100ml";
              const chosen = selectedSizes[p.id] || defaultSize;
              const avail = chosen === "50ml" ? p.stock_50ml : p.stock_100ml;

              return (
                <article
                  key={p.id}
                  className={`${styles.resultCard} ${idx === 0 ? styles.resultTop : ""}`}
                >
                  <div className={styles.matchBanner}>
                    <span>
                      <Sparkles size={12} style={{ display: "inline", marginRight: 5, verticalAlign: "-1px" }} aria-hidden="true" />
                      #{idx + 1} · {t.quiz.matchLabel.replace("{n}", String(rec.matchPercent))}
                    </span>
                    <span>{p.code}</span>
                  </div>

                  <Link href={`/parfums/${p.slug}`}>
                    <Image
                      src={p.image_url}
                      alt={p.name}
                      width={500}
                      height={500}
                      className={styles.resultImage}
                    />
                  </Link>

                  <div className={styles.resultBody}>
                    <Link href={`/parfums/${p.slug}`} className={styles.resultName}>
                      {p.name}
                    </Link>
                    <p className={styles.resultInspired}>
                      {t.product.inspiredBy} <strong>{p.inspired_by}</strong>
                    </p>
                    <p className={styles.resultReason}>
                      {locale === "fr" ? rec.reason_fr : rec.reason_en}
                    </p>

                    <div className={styles.sizeToggle}>
                      <button
                        type="button"
                        className={`${styles.sizeBtn} ${chosen === "50ml" ? styles.sizeBtnActive : ""}`}
                        onClick={() => setSelectedSizes((prev) => ({ ...prev, [p.id]: "50ml" }))}
                      >
                        50 ml · {formatTnd(p.price_50ml, locale)}
                      </button>
                      <button
                        type="button"
                        className={`${styles.sizeBtn} ${chosen === "100ml" ? styles.sizeBtnActive : ""}`}
                        onClick={() => setSelectedSizes((prev) => ({ ...prev, [p.id]: "100ml" }))}
                      >
                        100 ml · {formatTnd(p.price_100ml, locale)}
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={avail === 0}
                      className="btn btn-primary btn-sm"
                      style={{ width: "100%" }}
                      onClick={() => addToCart(p, chosen, 1, false)}
                    >
                      <ShoppingBag size={14} aria-hidden="true" />
                      {avail === 0 ? t.product.outOfStock : t.product.addToCart}
                    </button>

                    <Link
                      href={`/parfums/${p.slug}`}
                      className="btn btn-ghost btn-sm"
                      style={{ width: "100%" }}
                    >
                      {t.quiz.viewProduct}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className={styles.restartWrap}>
            <button type="button" className="btn btn-outline" onClick={restart}>
              <RotateCcw size={15} aria-hidden="true" />
              {t.quiz.restart}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
