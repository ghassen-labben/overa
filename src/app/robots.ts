import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/parfums", "/parfums/", "/quiz"],
        disallow: ["/admin", "/api/", "/commande"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
