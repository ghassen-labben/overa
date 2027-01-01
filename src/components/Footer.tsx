"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./StoreProvider";
import styles from "./Footer.module.css";

export function Footer() {
  const pathname = usePathname();
  const { locale, t } = useStore();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandCol}>
          <span className={styles.brandWord}>OVERA</span>
          <p className={styles.tagline}>{t.footer.tagline}</p>
        </div>

        <div>
          <h3 className={styles.colTitle}>{t.footer.colShop}</h3>
          <ul className={styles.linkList}>
            <li>
              <Link href="/parfums" className={styles.link}>
                {t.nav.catalog}
              </Link>
            </li>
            <li>
              <Link href="/parfums?gender=homme" className={styles.link}>
                {locale === "fr" ? "Pour Homme" : "For Men"}
              </Link>
            </li>
            <li>
              <Link href="/parfums?gender=femme" className={styles.link}>
                {locale === "fr" ? "Pour Femme" : "For Women"}
              </Link>
            </li>
            <li>
              <Link href="/parfums?gender=unisexe" className={styles.link}>
                {locale === "fr" ? "Unisexe" : "Unisex"}
              </Link>
            </li>
            <li>
              <Link href="/quiz" className={styles.link}>
                {t.nav.quiz}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className={styles.colTitle}>{t.footer.colInfo}</h3>
          <p className={styles.infoText}>{t.footer.deliveryInfo}</p>
          <p className={styles.infoText}>{t.footer.codInfo}</p>
          <p className={styles.infoText}>{t.footer.phoneInfo}</p>
          <p className={styles.infoText}>{t.footer.emailInfo}</p>
        </div>

        <div>
          <h3 className={styles.colTitle}>{t.footer.colBoutique}</h3>
          <span className={styles.soonBadge}>{t.nav.comingSoon}</span>
          <p className={styles.infoText}>{t.footer.boutiqueNote}</p>
          <p className={styles.infoText} style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>
            {t.footer.cookiePolicy}
          </p>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <div>
          <p style={{ marginBottom: 4 }}>© {new Date().getFullYear()} {t.footer.rights}</p>
          <p className={styles.disclaimer}>{t.footer.noAffiliation}</p>
        </div>
        <div className={styles.bottomLinks}>
          <Link href="/admin" className={styles.adminLink}>
            {t.footer.adminLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
