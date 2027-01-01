import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { listProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const products = listProducts({ activeOnly: true });

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/parfums`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/quiz`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/parfums/${product.slug}`,
    lastModified: new Date(product.updated_at.replace(" ", "T") + "Z"),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...productRoutes];
}
