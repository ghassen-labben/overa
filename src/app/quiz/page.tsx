import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import { getServerLocale } from "@/lib/i18n-server";
import { listProducts } from "@/lib/products";
import { QuizClient } from "./QuizClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isFr = locale === "fr";
  return {
    title: isFr ? "Quiz Olfactif Personnalisé" : "Personalized Scent Quiz",
    description: isFr
      ? "Répondez à 4 questions simples pour trouver votre extrait de parfum OVERA idéal disponible en Tunisie."
      : "Answer 4 quick questions to find your ideal OVERA extrait de parfum available in Tunisia.",
    alternates: { canonical: `${SITE_URL}/quiz` },
  };
}

export default function QuizPage() {
  const products = listProducts({ activeOnly: true });
  return <QuizClient products={products} />;
}
