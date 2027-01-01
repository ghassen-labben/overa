import type { Metadata } from "next";
import { Barlow_Condensed, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/constants";
import { getServerCartCookie, getServerLocale, getServerWishlistCookie } from "@/lib/i18n-server";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { WishlistDrawer } from "@/components/WishlistDrawer";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isFr = locale === "fr";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: isFr
        ? "OVERA Tunisie | Extraits de Parfum & Dupe de Luxe"
        : "OVERA Tunisia | Luxury Inspired Extrait de Parfum",
      template: "%s | OVERA Tunisie",
    },
    description: isFr
      ? "Découvrez OVERA : extraits de parfum haute tenue (50 ml & 100 ml) inspirés des icônes de la parfumerie. Livraison 24–48h partout en Tunisie, paiement à la livraison."
      : "Discover OVERA: high-concentration inspired extraits de parfum (50 ml & 100 ml). 24–48h delivery across Tunisia with Cash on Delivery.",
    keywords: [
      "parfum tunisie",
      "dupe parfum tunisie",
      "extrait de parfum tunisie",
      "parfum equivalent tunis",
      "paiement a la livraison parfum",
      "OVERA",
    ],
    openGraph: {
      type: "website",
      locale: isFr ? "fr_TN" : "en_US",
      siteName: "OVERA",
      title: isFr
        ? "OVERA Tunisie — Extraits de Parfum Haute Tenue"
        : "OVERA Tunisia — High-Concentration Extrait de Parfum",
      description: isFr
        ? "Inspirations de haute parfumerie en 50 ml et 100 ml. Paiement à la livraison dans les 24 gouvernorats."
        : "Luxury fragrance inspirations in 50 ml and 100 ml. Cash on Delivery across all 24 governorates.",
      images: [{ url: "/images/hero_overa.jpg", width: 1408, height: 768, alt: "OVERA Extraits de Parfum" }],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, initialCart, initialWishlist] = await Promise.all([
    getServerLocale(),
    getServerCartCookie(),
    getServerWishlistCookie(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "OVERA",
        url: SITE_URL,
        logo: `${SITE_URL}/images/hero_overa.jpg`,
        areaServed: { "@type": "Country", name: "Tunisia" },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+21650000000",
          contactType: "customer service",
          availableLanguage: ["French", "English"],
        },
      },
      {
        "@type": "WebSite",
        name: "OVERA Tunisie",
        url: SITE_URL,
        inLanguage: ["fr-TN", "en"],
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/parfums?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang={locale}
      className={`${barlowCondensed.variable} ${cormorantGaramond.variable} ${plusJakartaSans.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <StoreProvider
          initialLocale={locale}
          initialCart={initialCart}
          initialWishlist={initialWishlist}
        >
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <WishlistDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
