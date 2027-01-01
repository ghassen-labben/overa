import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import { getServerLocale } from "@/lib/i18n-server";
import { listProducts } from "@/lib/products";
import { CatalogClient } from "./CatalogClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isFr = locale === "fr";

  return {
    title: isFr ? "Catalogue de Parfums" : "Fragrance Catalog",
    description: isFr
      ? "Parcourez tous les extraits de parfum OVERA inspirés des plus grandes maisons. Formats 50 ml et 100 ml, stock en temps réel, paiement à la livraison en Tunisie."
      : "Browse all OVERA inspired extraits de parfum in 50 ml and 100 ml. Real-time inventory and Cash on Delivery across Tunisia.",
    alternates: { canonical: `${SITE_URL}/parfums` },
  };
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string; family?: string; sort?: string; size?: string }>;
}) {
  const sp = await searchParams;
  const products = listProducts({ activeOnly: true });

  return (
    <CatalogClient
      initialProducts={products}
      initialGender={sp.gender || ""}
      initialFamily={sp.family || ""}
      initialQuery={sp.q || ""}
      initialSort={sp.sort || "featured"}
      initialSize={sp.size || ""}
    />
  );
}
