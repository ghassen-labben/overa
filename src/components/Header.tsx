"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, MapPin, Menu, Moon, Search, ShoppingBag, Sparkles, Sun, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import styles from "./Header.module.css";

export function Header() {
  const pathname = usePathname();
  const {
    locale,
    t,
    setLocale,
    theme,
    toggleTheme,
    cartCount,
    wishlistIds,
    setCartOpen,
    setSearchOpen,
    setWishlistOpen,
  } = useStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [mobileBoutiqueNote, setMobileBoutiqueNote] = useState(false);
  const boutiqueRef = useRef<HTMLDivElement | null>(null);

  // Hide storefront chrome on /admin so admin panel stays focused
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <HeaderInner
      pathname={pathname || "/"}
      locale={locale}
      t={t}
      setLocale={setLocale}
      theme={theme}
      toggleTheme={toggleTheme}
      cartCount={cartCount}
      wishlistCount={wishlistIds.length}
      onOpenCart={() => setCartOpen(true)}
      onOpenSearch={() => setSearchOpen(true)}
      onOpenWishlist={() => setWishlistOpen(true)}
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
      tooltipOpen={tooltipOpen}
      setTooltipOpen={setTooltipOpen}
      mobileBoutiqueNote={mobileBoutiqueNote}
      setMobileBoutiqueNote={setMobileBoutiqueNote}
      boutiqueRef={boutiqueRef}
    />
  );
}

interface HeaderInnerProps {
  pathname: string;
  locale: "fr" | "en";
  t: ReturnType<typeof useStore>["t"];
  setLocale: (l: "fr" | "en") => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  tooltipOpen: boolean;
  setTooltipOpen: (v: boolean) => void;
  mobileBoutiqueNote: boolean;
  setMobileBoutiqueNote: (v: boolean) => void;
  boutiqueRef: React.RefObject<HTMLDivElement | null>;
}

function HeaderInner({
  pathname,
  locale,
  t,
  setLocale,
  theme,
  toggleTheme,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenSearch,
  onOpenWishlist,
  menuOpen,
  setMenuOpen,
  tooltipOpen,
  setTooltipOpen,
  mobileBoutiqueNote,
  setMobileBoutiqueNote,
  boutiqueRef,
}: HeaderInnerProps) {
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (boutiqueRef.current && !boutiqueRef.current.contains(e.target as Node)) {
        setTooltipOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [boutiqueRef, setTooltipOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setTooltipOpen(false);
  }, [pathname, setMenuOpen, setTooltipOpen]);

  return (
    <>
      <header className={styles.wrapper}>
        <div className={styles.announcement}>
          <span className={styles.announcementDesktop}>{t.announcement}</span>
          <span className={styles.announcementMobile}>{t.announcementMobile}</span>
        </div>

        <div className={`container ${styles.bar}`}>
          {/* Desktop Left Nav */}
          <nav className={styles.leftNav} aria-label="Navigation principale">
            <Link
              href="/parfums"
              id="nav-catalog"
              className={`${styles.navLink} ${pathname.startsWith("/parfums") ? styles.navLinkActive : ""}`}
            >
              {t.nav.catalog}
            </Link>
            <Link
              href="/quiz"
              id="nav-quiz"
              className={`${styles.navLink} ${pathname.startsWith("/quiz") ? styles.navLinkActive : ""}`}
            >
              <Sparkles size={13} aria-hidden="true" />
              {t.nav.quiz}
            </Link>
            <div className={styles.boutiqueWrap} ref={boutiqueRef}>
              <button
                type="button"
                id="nav-boutique-btn"
                aria-expanded={tooltipOpen}
                aria-describedby="boutique-tooltip"
                className={`${styles.boutiqueBtn} ${tooltipOpen ? styles.boutiqueBtnOpen : ""}`}
                onClick={() => setTooltipOpen(!tooltipOpen)}
              >
                <MapPin size={13} aria-hidden="true" />
                {t.nav.boutique}
                <span className={styles.soonDot} aria-hidden="true" />
              </button>
              <div
                id="boutique-tooltip"
                role="tooltip"
                className={`${styles.tooltip} ${tooltipOpen ? styles.tooltipOpen : ""}`}
              >
                <span className={styles.tooltipTitle}>{t.nav.comingSoon}</span>
                <span className={styles.tooltipText}>{t.nav.comingSoonSub}</span>
              </div>
            </div>
          </nav>

          {/* Mobile Left Icons */}
          <div className={styles.mobileLeft}>
            <button
              type="button"
              id="mobile-menu-open"
              className={styles.iconBtn}
              aria-label={t.nav.menu}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <button
              type="button"
              id="mobile-search-open"
              className={styles.iconBtn}
              aria-label={t.nav.search}
              onClick={onOpenSearch}
            >
              <Search size={18} />
            </button>
          </div>

          {/* Centered Brand Wordmark */}
          <Link href="/" className={styles.logo} aria-label="OVERA Accueil">
            <span className={styles.logoWord}>OVERA</span>
            <span className={styles.logoSub}>Parfums</span>
          </Link>

          {/* Right Utilities — NO customer login/account anywhere */}
          <div className={styles.rightActions}>
            <button
              type="button"
              id="header-search-btn"
              className={`${styles.iconBtn} ${styles.desktopOnly}`}
              aria-label={t.nav.search}
              onClick={onOpenSearch}
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              id="header-wishlist-btn"
              className={`${styles.iconBtn} ${styles.desktopOnly}`}
              aria-label={t.nav.wishlist}
              onClick={onOpenWishlist}
            >
              <Heart size={18} />
              {wishlistCount > 0 && <span className={styles.badge}>{wishlistCount}</span>}
            </button>

            <div className={styles.langToggle} role="group" aria-label="Language">
              <button
                type="button"
                id="lang-fr-btn"
                aria-pressed={locale === "fr"}
                className={`${styles.langOption} ${locale === "fr" ? styles.langOptionActive : ""}`}
                onClick={() => setLocale("fr")}
              >
                FR
              </button>
              <button
                type="button"
                id="lang-en-btn"
                aria-pressed={locale === "en"}
                className={`${styles.langOption} ${locale === "en" ? styles.langOptionActive : ""}`}
                onClick={() => setLocale("en")}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              id="header-theme-btn"
              className={styles.iconBtn}
              aria-pressed={theme === "light"}
              aria-label={
                theme === "dark"
                  ? locale === "fr"
                    ? "Mode clair"
                    : "Light mode"
                  : locale === "fr"
                  ? "Mode nuit"
                  : "Night mode"
              }
              title={
                theme === "dark"
                  ? locale === "fr"
                    ? "Mode clair"
                    : "Light mode"
                  : locale === "fr"
                  ? "Mode nuit"
                  : "Night mode"
              }
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              id="header-cart-btn"
              className={styles.iconBtn}
              aria-label={t.nav.cart}
              onClick={onOpenCart}
            >
              <ShoppingBag size={19} />
              {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <>
          <div
            className={styles.drawerBackdrop}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className={styles.drawerPanel} aria-label="Menu mobile">
            <div className={styles.drawerHeader}>
              <span className={styles.logoWord} style={{ fontSize: "1.45rem", paddingLeft: 0 }}>
                OVERA
              </span>
              <button
                type="button"
                id="mobile-menu-close"
                className={styles.iconBtn}
                aria-label={t.nav.close}
                onClick={() => setMenuOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <nav className={styles.drawerNav}>
              <Link href="/" className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <span>{locale === "fr" ? "Accueil" : "Home"}</span>
              </Link>
              <Link href="/parfums" className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <span>{t.nav.catalog}</span>
              </Link>
              <Link href="/quiz" className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <span>{t.nav.quiz}</span>
                <Sparkles size={16} color="var(--accent-champagne)" aria-hidden="true" />
              </Link>

              <div className={styles.drawerBoutiqueBlock}>
                <button
                  type="button"
                  id="mobile-boutique-btn"
                  className={styles.drawerBoutiqueBtn}
                  aria-expanded={mobileBoutiqueNote}
                  onClick={() => setMobileBoutiqueNote(!mobileBoutiqueNote)}
                >
                  <span>{t.nav.boutique}</span>
                  <span className={styles.drawerSoonPill}>{t.nav.comingSoon}</span>
                </button>
                {mobileBoutiqueNote && (
                  <p className={styles.drawerTooltipNote} role="tooltip">
                    {t.nav.comingSoonSub}
                  </p>
                )}
              </div>

              <button
                type="button"
                className={styles.drawerLink}
                style={{ width: "100%", textAlign: "left" }}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenWishlist();
                }}
              >
                <span>{t.nav.wishlist}</span>
                <span style={{ fontSize: "0.95rem", color: "var(--accent-champagne)" }}>
                  {wishlistCount}
                </span>
              </button>

              <button
                type="button"
                id="mobile-theme-btn"
                className={styles.drawerLink}
                style={{ width: "100%", textAlign: "left" }}
                onClick={toggleTheme}
              >
                <span>
                  {theme === "dark"
                    ? locale === "fr"
                      ? "Mode clair"
                      : "Light mode"
                    : locale === "fr"
                    ? "Mode nuit"
                    : "Night mode"}
                </span>
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </nav>

            <div className={styles.drawerFooter}>
              <p className={styles.drawerMeta}>{t.footer.deliveryInfo}</p>
              <p className={styles.drawerMeta}>{t.footer.codInfo}</p>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
