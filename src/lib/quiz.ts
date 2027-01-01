import { translateFamily, translateOccasion } from "./i18n";
import type { Product, QuizAnswers, QuizRecommendation } from "./types";

export function scoreQuizMatches(products: Product[], answers: QuizAnswers): QuizRecommendation[] {
  const available = products.filter((p) => p.is_active && (p.stock_50ml > 0 || p.stock_100ml > 0));

  const targetIntensity =
    answers.intensity === "soft" ? 2.5 : answers.intensity === "balanced" ? 3.8 : 4.8;

  const scored = available.map((product) => {
    let score = 48;
    const reasonsFr: string[] = [];
    const reasonsEn: string[] = [];

    if (answers.gender === "all") {
      if (product.gender === "unisexe") {
        score += 18;
        reasonsFr.push("profil unisexe équilibré");
        reasonsEn.push("balanced unisex profile");
      } else {
        score += 10;
      }
    } else if (product.gender === answers.gender) {
      score += 20;
    } else if (product.gender === "unisexe") {
      score += 14;
      reasonsFr.push("signature mixte facile à porter");
      reasonsEn.push("versatile unisex signature");
    }

    if (product.occasions.includes(answers.occasion)) {
      score += 16;
      reasonsFr.push(`idéal en ${translateOccasion(answers.occasion, "fr").toLowerCase()}`);
      reasonsEn.push(`ideal for ${translateOccasion(answers.occasion, "en").toLowerCase()}`);
    }

    if (answers.family === "surprise") {
      if (product.is_bestseller) {
        score += 12;
        reasonsFr.push("best-seller plébiscité");
        reasonsEn.push("top-rated bestseller");
      }
      if (product.is_new) {
        score += 6;
      }
    } else if (product.family === answers.family) {
      score += 18;
      reasonsFr.push(`cœur ${translateFamily(product.family, "fr").toLowerCase()}`);
      reasonsEn.push(`${translateFamily(product.family, "en").toLowerCase()} core`);
    } else if (product.accords.includes(answers.family)) {
      score += 9;
    }

    const diff = Math.abs(product.intensity - targetIntensity);
    const intensityBonus = Math.max(0, 12 - diff * 4.5);
    score += intensityBonus;

    if (diff <= 0.8) {
      reasonsFr.push(
        answers.intensity === "intense"
          ? "sillage puissant longue tenue"
          : answers.intensity === "soft"
          ? "tenue douce et élégante"
          : "projection maîtrisée"
      );
      reasonsEn.push(
        answers.intensity === "intense"
          ? "bold long-lasting trail"
          : answers.intensity === "soft"
          ? "soft, intimate elegance"
          : "balanced projection"
      );
    }

    const matchPercent = Math.min(98, Math.max(76, Math.round(score)));
    const reason_fr =
      reasonsFr.length > 0
        ? `Recommandé pour son ${reasonsFr.slice(0, 2).join(" et ")}.`
        : "Un équilibre olfactif polyvalent plébiscité par nos clients.";
    const reason_en =
      reasonsEn.length > 0
        ? `Matched for its ${reasonsEn.slice(0, 2).join(" and ")}.`
        : "A versatile signature adored by our customers.";

    return {
      product,
      matchPercent,
      reason_fr,
      reason_en,
      rawScore: score + (product.is_bestseller ? 2 : 0),
    };
  });

  return scored
    .sort((a, b) => b.rawScore - a.rawScore)
    .slice(0, 3)
    .map(({ product, matchPercent, reason_fr, reason_en }) => ({
      product,
      matchPercent,
      reason_fr,
      reason_en,
    }));
}
