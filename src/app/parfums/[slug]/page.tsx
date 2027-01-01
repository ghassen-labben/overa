import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/constants";
import { getServerLocale } from "@/lib/i18n-server";
import { getProductBySlug, listProducts } from "@/lib/products";
import { ProductDetailClient } from "./ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Parfum introuvable" };

  const locale = await getServerLocale();
  const isFr = locale === "fr";
  const desc = isFr ? product.description_fr : product.description_en;

  return {
    title: isFr
      ? `${product.name} (${product.code}) — Inspiré de ${product.inspired_by}`
      : `${product.name} (${product.code}) — Inspired by ${product.inspired_by}`,
    description: desc,
    alternates: { canonical: `${SITE_URL}/parfums/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} | OVERA`,
      description: desc,
      images: [{ url: product.image_url, width: 1024, height: 1024, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = listProducts({ activeOnly: true })
    .filter((p) => p.id !== product.id && (p.family === product.family || p.gender === product.gender))
    .slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `OVERA ${product.name}`,
    sku: product.code,
    image: [`${SITE_URL}${product.image_url}`],
    description: product.description_fr,
    brand: { "@type": "Brand", name: "OVERA" },
    offers: [
      {
        "@type": "Offer",
        name: "50 ml",
        sku: `${product.code}-50ML`,
        priceCurrency: "TND",
        price: product.price_50ml,
        availability:
          product.stock_50ml > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${SITE_URL}/parfums/${product.slug}`,
      },
      {
        "@type": "Offer",
        name: "100 ml",
        sku: `${product.code}-100ML`,
        priceCurrency: "TND",
        price: product.price_100ml,
        availability:
          product.stock_100ml > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${SITE_URL}/parfums/${product.slug}`,
      },
    ],
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Parfums", item: `${SITE_URL}/parfums` },
      { "@type": "ListItem", position: 3, name: product.name, item: `${SITE_URL}/parfums/${product.slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}
