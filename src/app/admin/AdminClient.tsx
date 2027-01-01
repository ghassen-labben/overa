"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Minus,
  Moon,
  Package,
  Pencil,
  Plus,
  ShoppingCart,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { STUDIO_IMAGE_PRESETS } from "@/lib/constants";
import { formatTnd, translateOrderStatus } from "@/lib/i18n";
import { useStore } from "@/components/StoreProvider";
import type {
  Gender,
  InventoryStats,
  Order,
  OrderStats,
  OrderStatus,
  Product,
  ScentFamily,
} from "@/lib/types";
import styles from "./Admin.module.css";

interface AdminClientProps {
  initialAuthenticated: boolean;
  initialProducts: Product[];
  initialInventoryStats: InventoryStats | null;
  initialOrders: Order[];
  initialOrderStats: OrderStats | null;
  isProduction: boolean;
}

interface DraftVariant {
  price_50ml: number;
  stock_50ml: number;
  price_100ml: number;
  stock_100ml: number;
  is_active: boolean;
}

interface ProductFormState {
  id?: number;
  code: string;
  name: string;
  inspired_by: string;
  inspired_brand: string;
  gender: Gender;
  family: ScentFamily;
  accords: string;
  description_fr: string;
  description_en: string;
  notes_top_fr: string;
  notes_heart_fr: string;
  notes_base_fr: string;
  intensity: number;
  longevity_hours: number;
  concentration_pct: number;
  image_url: string;
  price_50ml: number;
  stock_50ml: number;
  price_100ml: number;
  stock_100ml: number;
  is_bestseller: boolean;
  is_new: boolean;
  is_active: boolean;
}

function emptyForm(): ProductFormState {
  return {
    code: "",
    name: "",
    inspired_by: "",
    inspired_brand: "",
    gender: "unisexe",
    family: "boise",
    accords: "boise, ambre, musque",
    description_fr: "Extrait de parfum haute concentration formulé pour une tenue exceptionnelle.",
    description_en: "High-concentration extrait de parfum crafted for long-lasting wear.",
    notes_top_fr: "Bergamote, Poivre rose",
    notes_heart_fr: "Iris, Cèdre",
    notes_base_fr: "Ambre gris, Santal, Musc",
    intensity: 4,
    longevity_hours: 12,
    concentration_pct: 30,
    image_url: "/images/bottle_woody_amber.jpg",
    price_50ml: 79,
    stock_50ml: 12,
    price_100ml: 129,
    stock_100ml: 8,
    is_bestseller: false,
    is_new: true,
    is_active: true,
  };
}

function splitCsv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AdminClient({
  initialAuthenticated,
  initialProducts,
  initialInventoryStats,
  initialOrders,
  initialOrderStats,
  isProduction,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<"inventory" | "orders">("inventory");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [invStats, setInvStats] = useState<InventoryStats | null>(initialInventoryStats);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [ordStats, setOrdStats] = useState<OrderStats | null>(initialOrderStats);

  const [search, setSearch] = useState("");
  const [invFilter, setInvFilter] = useState<"all" | "low" | "out" | "hidden">("all");
  const [orderFilter, setOrderFilter] = useState<"all" | OrderStatus>("all");

  const [drafts, setDrafts] = useState<Record<number, DraftVariant>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(emptyForm());
  const [formError, setFormError] = useState<string | null>(null);
  const [formSaving, setFormSaving] = useState(false);

  const loadAll = async () => {
    const [pRes, oRes] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/admin/orders", { cache: "no-store" }),
    ]);
    if (pRes.ok) {
      const pd = (await pRes.json()) as { products: Product[]; stats: InventoryStats };
      setProducts(pd.products);
      setInvStats(pd.stats);
    }
    if (oRes.ok) {
      const od = (await oRes.json()) as { orders: Order[]; stats: OrderStats };
      setOrders(od.orders);
      setOrdStats(od.stats);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Mot de passe incorrect.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadAll();
    } catch {
      setLoginError("Erreur réseau.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  };

  const flashFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const getDraft = (p: Product): DraftVariant =>
    drafts[p.id] || {
      price_50ml: p.price_50ml,
      stock_50ml: p.stock_50ml,
      price_100ml: p.price_100ml,
      stock_100ml: p.stock_100ml,
      is_active: p.is_active,
    };

  const setDraftField = (p: Product, patch: Partial<DraftVariant>) => {
    setDrafts((prev) => ({
      ...prev,
      [p.id]: { ...getDraft(p), ...patch },
    }));
  };

  const saveInline = async (p: Product) => {
    const d = getDraft(p);
    setSavingId(p.id);
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d),
      });
      const data = (await res.json()) as { product?: Product; stats?: InventoryStats; error?: string };
      if (!res.ok || !data.product) {
        flashFeedback(data.error || "Erreur lors de la sauvegarde.");
        return;
      }
      setProducts((prev) => prev.map((item) => (item.id === p.id ? data.product! : item)));
      if (data.stats) setInvStats(data.stats);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[p.id];
        return next;
      });
      setSavedId(p.id);
      window.setTimeout(() => setSavedId((curr) => (curr === p.id ? null : curr)), 1800);
      flashFeedback(`Stock mis à jour pour ${data.product.code}`);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Supprimer définitivement ${p.code} · ${p.name} ?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    const data = (await res.json()) as { ok?: boolean; stats?: InventoryStats };
    if (res.ok && data.ok) {
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      if (data.stats) setInvStats(data.stats);
      flashFeedback(`${p.code} supprimé`);
    }
  };

  const openAddModal = () => {
    setForm(emptyForm());
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setForm({
      id: p.id,
      code: p.code,
      name: p.name,
      inspired_by: p.inspired_by,
      inspired_brand: p.inspired_brand,
      gender: p.gender,
      family: p.family,
      accords: p.accords.join(", "),
      description_fr: p.description_fr,
      description_en: p.description_en,
      notes_top_fr: p.notes_top_fr.join(", "),
      notes_heart_fr: p.notes_heart_fr.join(", "),
      notes_base_fr: p.notes_base_fr.join(", "),
      intensity: p.intensity,
      longevity_hours: p.longevity_hours,
      concentration_pct: p.concentration_pct,
      image_url: p.image_url,
      price_50ml: p.price_50ml,
      stock_50ml: p.stock_50ml,
      price_100ml: p.price_100ml,
      stock_100ml: p.stock_100ml,
      is_bestseller: p.is_bestseller,
      is_new: p.is_new,
      is_active: p.is_active,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSaving(true);
    const payload = {
      code: form.code,
      name: form.name,
      inspired_by: form.inspired_by,
      inspired_brand: form.inspired_brand,
      gender: form.gender,
      family: form.family,
      accords: splitCsv(form.accords).slice(0, 3),
      description_fr: form.description_fr,
      description_en: form.description_en,
      notes_top_fr: splitCsv(form.notes_top_fr),
      notes_top_en: splitCsv(form.notes_top_fr),
      notes_heart_fr: splitCsv(form.notes_heart_fr),
      notes_heart_en: splitCsv(form.notes_heart_fr),
      notes_base_fr: splitCsv(form.notes_base_fr),
      notes_base_en: splitCsv(form.notes_base_fr),
      occasions: ["quotidien", "signature"],
      intensity: Number(form.intensity),
      longevity_hours: Number(form.longevity_hours),
      concentration_pct: Number(form.concentration_pct),
      image_url: form.image_url,
      price_50ml: Number(form.price_50ml),
      stock_50ml: Number(form.stock_50ml),
      price_100ml: Number(form.price_100ml),
      stock_100ml: Number(form.stock_100ml),
      is_bestseller: form.is_bestseller,
      is_new: form.is_new,
      is_active: form.is_active,
    };

    try {
      const url = form.id ? `/api/admin/products/${form.id}` : "/api/admin/products";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { product?: Product; stats?: InventoryStats; error?: string };
      if (!res.ok || !data.product) {
        setFormError(data.error || "Erreur de validation.");
        return;
      }

      if (form.id) {
        setProducts((prev) => prev.map((item) => (item.id === form.id ? data.product! : item)));
        flashFeedback(`${data.product.code} modifié`);
      } else {
        setProducts((prev) => [data.product!, ...prev]);
        flashFeedback(`${data.product.code} ajouté au catalogue`);
      }
      if (data.stats) setInvStats(data.stats);
      setModalOpen(false);
    } finally {
      setFormSaving(false);
    }
  };

  const handleOrderStatusChange = async (orderId: number, status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as {
      order?: Order;
      orderStats?: OrderStats;
      inventoryStats?: InventoryStats;
      products?: Product[];
      error?: string;
    };
    if (!res.ok || !data.order) {
      flashFeedback(data.error || "Impossible de mettre à jour la commande.");
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
    if (data.orderStats) setOrdStats(data.orderStats);
    if (data.inventoryStats) setInvStats(data.inventoryStats);
    if (data.products) setProducts(data.products);
    flashFeedback(`Commande ${data.order.order_code} → ${translateOrderStatus(status, "fr")}`);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (invFilter === "low" && !(p.stock_50ml > 0 && p.stock_50ml <= 5 || p.stock_100ml > 0 && p.stock_100ml <= 5)) {
        return false;
      }
      if (invFilter === "out" && !(p.stock_50ml === 0 || p.stock_100ml === 0)) {
        return false;
      }
      if (invFilter === "hidden" && p.is_active) return false;
      if (q) {
        const hay = `${p.code} ${p.name} ${p.inspired_by} ${p.inspired_brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, invFilter]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const { theme, toggleTheme } = useStore();

  if (!authenticated) {
    return (
      <div className={styles.loginWrap} style={{ position: "relative" }}>
        <button
          type="button"
          id="admin-theme-btn"
          className="btn btn-ghost btn-sm"
          style={{ position: "absolute", top: 20, right: 20 }}
          aria-label={theme === "dark" ? "Mode clair" : "Mode nuit"}
          onClick={toggleTheme}
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          <span>{theme === "dark" ? "Mode clair" : "Mode nuit"}</span>
        </button>

        <form className={styles.loginCard} onSubmit={handleLogin}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Lock size={26} color="var(--accent-champagne)" aria-hidden="true" />
          </div>
          <span className={styles.loginBrand}>OVERA</span>
          <p className={styles.loginSub}>Espace gestion · Inventaire &amp; Commandes</p>

          <div className={styles.field}>
            <label htmlFor="admin-password-input" className={styles.fieldLabel}>
              Mot de passe administrateur
            </label>
            <input
              id="admin-password-input"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className={styles.fieldInput}
            />
          </div>

          {!isProduction && (
            <p className={styles.hintBox}>
              Environnement local : mot de passe par défaut <code>overa-admin-2027</code> (configurable via{" "}
              <code>OVERA_ADMIN_PASSWORD</code>).
            </p>
          )}

          {loginError && <div className={styles.errorBox}>{loginError}</div>}

          <button type="submit" id="admin-login-btn" disabled={loginLoading} className="btn btn-champagne">
            {loginLoading ? "Connexion..." : "Se connecter"}
          </button>

          <Link href="/" style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)" }}>
            ← Retour à la boutique
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={`container ${styles.topbarInner}`}>
          <div className={styles.brandRow}>
            <span className={styles.brandWord}>OVERA</span>
            <span className={styles.adminPill}>Admin</span>
          </div>

          <div className={styles.topbarActions}>
            <button
              type="button"
              id="admin-theme-btn"
              className="btn btn-ghost btn-sm"
              aria-label={theme === "dark" ? "Mode clair" : "Mode nuit"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === "dark" ? "Clair" : "Nuit"}</span>
            </button>
            <Link href="/" className="btn btn-ghost btn-sm">
              <ExternalLink size={14} aria-hidden="true" />
              Voir la boutique
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              <LogOut size={14} aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <div className={`container ${styles.main}`}>
        <div className={styles.tabsRow}>
          <div className={styles.tabs}>
            <button
              type="button"
              id="admin-tab-inventory"
              className={`${styles.tabBtn} ${tab === "inventory" ? styles.tabBtnActive : ""}`}
              onClick={() => setTab("inventory")}
            >
              <Package size={16} aria-hidden="true" />
              Inventaire ({products.length})
            </button>
            <button
              type="button"
              id="admin-tab-orders"
              className={`${styles.tabBtn} ${tab === "orders" ? styles.tabBtnActive : ""}`}
              onClick={() => setTab("orders")}
            >
              <ShoppingCart size={16} aria-hidden="true" />
              Commandes COD ({orders.length})
            </button>
          </div>

          {tab === "inventory" && (
            <button type="button" id="admin-add-product-btn" className="btn btn-champagne btn-sm" onClick={openAddModal}>
              <Plus size={15} aria-hidden="true" />
              Ajouter un parfum
            </button>
          )}
        </div>

        {tab === "inventory" ? (
          <>
            {invStats && (
              <div className={styles.kpiGrid}>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Références actives</span>
                  <span className={styles.kpiVal}>
                    {invStats.activeProducts}/{invStats.totalProducts}
                  </span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Flacons en stock</span>
                  <span className={`${styles.kpiVal} ${styles.kpiGold}`}>{invStats.totalUnits}</span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Variantes stock faible (≤5)</span>
                  <span className={`${styles.kpiVal} ${styles.kpiWarn}`}>{invStats.lowStockVariants}</span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Variantes en rupture</span>
                  <span className={`${styles.kpiVal} ${styles.kpiDanger}`}>{invStats.outOfStockVariants}</span>
                </div>
              </div>
            )}

            <div className={styles.toolbar}>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrer par code, nom ou inspiration..."
                className={styles.searchInput}
              />
              <div className={styles.chipRow}>
                {(
                  [
                    { key: "all", label: "Tous" },
                    { key: "low", label: "Stock faible" },
                    { key: "out", label: "Rupture" },
                    { key: "hidden", label: "Masqués" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`${styles.filterChip} ${invFilter === f.key ? styles.filterChipActive : ""}`}
                    onClick={() => setInvFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.inventoryList}>
              {filteredProducts.map((p) => {
                const d = getDraft(p);
                const isDirty = Boolean(drafts[p.id]);
                return (
                  <div
                    key={p.id}
                    className={`${styles.invCard} ${isDirty ? styles.invCardDirty : ""} ${
                      !d.is_active ? styles.invCardHidden : ""
                    }`}
                  >
                    <Image src={p.image_url} alt={p.name} width={64} height={64} className={styles.invThumb} />

                    <div className={styles.invInfo}>
                      <div className={styles.invTitle}>
                        <span className={styles.invCode}>{p.code}</span>
                        <span>{p.name}</span>
                      </div>
                      <p className={styles.invSub}>
                        {p.inspired_by} · {p.inspired_brand}
                      </p>
                      <p className={styles.invSub} style={{ color: "var(--text-muted)" }}>
                        {d.is_active ? "Visible en boutique" : "Masqué"}
                      </p>
                    </div>

                    {/* 50 ml inline editor */}
                    <div className={styles.variantEditor}>
                      <div className={styles.variantHeader}>
                        <span>50 ml</span>
                        <span
                          className={
                            d.stock_50ml === 0
                              ? styles.statusOut
                              : d.stock_50ml <= 5
                              ? styles.statusLow
                              : styles.statusOk
                          }
                        >
                          {d.stock_50ml === 0 ? "Rupture" : d.stock_50ml <= 5 ? "Faible" : "OK"}
                        </span>
                      </div>
                      <div className={styles.variantControls}>
                        <input
                          type="number"
                          min={1}
                          aria-label={`Prix 50ml ${p.code}`}
                          value={d.price_50ml}
                          onChange={(e) => setDraftField(p, { price_50ml: Number(e.target.value) })}
                          className={styles.priceInput}
                        />
                        <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>DT</span>
                        <div className={styles.stepper}>
                          <button
                            type="button"
                            className={styles.stepBtn}
                            aria-label={`Diminuer stock 50ml ${p.code}`}
                            onClick={() => setDraftField(p, { stock_50ml: Math.max(0, d.stock_50ml - 1) })}
                          >
                            <Minus size={12} />
                          </button>
                          <input
                            type="number"
                            min={0}
                            id={`stock-50-${p.code.toLowerCase()}`}
                            aria-label={`Stock 50ml ${p.code}`}
                            value={d.stock_50ml}
                            onChange={(e) =>
                              setDraftField(p, { stock_50ml: Math.max(0, Math.floor(Number(e.target.value))) })
                            }
                            className={styles.qtyInput}
                          />
                          <button
                            type="button"
                            className={styles.stepBtn}
                            aria-label={`Augmenter stock 50ml ${p.code}`}
                            onClick={() => setDraftField(p, { stock_50ml: d.stock_50ml + 1 })}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 100 ml inline editor */}
                    <div className={styles.variantEditor}>
                      <div className={styles.variantHeader}>
                        <span>100 ml</span>
                        <span
                          className={
                            d.stock_100ml === 0
                              ? styles.statusOut
                              : d.stock_100ml <= 5
                              ? styles.statusLow
                              : styles.statusOk
                          }
                        >
                          {d.stock_100ml === 0 ? "Rupture" : d.stock_100ml <= 5 ? "Faible" : "OK"}
                        </span>
                      </div>
                      <div className={styles.variantControls}>
                        <input
                          type="number"
                          min={1}
                          aria-label={`Prix 100ml ${p.code}`}
                          value={d.price_100ml}
                          onChange={(e) => setDraftField(p, { price_100ml: Number(e.target.value) })}
                          className={styles.priceInput}
                        />
                        <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>DT</span>
                        <div className={styles.stepper}>
                          <button
                            type="button"
                            className={styles.stepBtn}
                            aria-label={`Diminuer stock 100ml ${p.code}`}
                            onClick={() => setDraftField(p, { stock_100ml: Math.max(0, d.stock_100ml - 1) })}
                          >
                            <Minus size={12} />
                          </button>
                          <input
                            type="number"
                            min={0}
                            id={`stock-100-${p.code.toLowerCase()}`}
                            aria-label={`Stock 100ml ${p.code}`}
                            value={d.stock_100ml}
                            onChange={(e) =>
                              setDraftField(p, { stock_100ml: Math.max(0, Math.floor(Number(e.target.value))) })
                            }
                            className={styles.qtyInput}
                          />
                          <button
                            type="button"
                            className={styles.stepBtn}
                            aria-label={`Augmenter stock 100ml ${p.code}`}
                            onClick={() => setDraftField(p, { stock_100ml: d.stock_100ml + 1 })}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className={styles.invActions}>
                      <button
                        type="button"
                        id={`save-${p.code.toLowerCase()}`}
                        disabled={!isDirty || savingId === p.id}
                        className={`btn btn-sm ${isDirty ? "btn-champagne" : "btn-ghost"}`}
                        onClick={() => saveInline(p)}
                      >
                        {savedId === p.id ? (
                          <>
                            <Check size={14} /> OK
                          </>
                        ) : savingId === p.id ? (
                          "..."
                        ) : (
                          "Enregistrer"
                        )}
                      </button>

                      <button
                        type="button"
                        className={styles.iconAction}
                        title={d.is_active ? "Masquer du catalogue" : "Afficher en boutique"}
                        onClick={() => setDraftField(p, { is_active: !d.is_active })}
                      >
                        {d.is_active ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>

                      <button
                        type="button"
                        className={styles.iconAction}
                        title="Modifier la fiche complète"
                        onClick={() => openEditModal(p)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        className={`${styles.iconAction} ${styles.deleteAction}`}
                        title="Supprimer"
                        onClick={() => handleDelete(p)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {ordStats && (
              <div className={styles.kpiGrid}>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Total commandes</span>
                  <span className={styles.kpiVal}>{ordStats.totalOrders}</span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>En attente</span>
                  <span className={`${styles.kpiVal} ${styles.kpiWarn}`}>{ordStats.pendingOrders}</span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Livrées</span>
                  <span className={styles.kpiVal}>{ordStats.deliveredOrders}</span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Volume actif</span>
                  <span className={`${styles.kpiVal} ${styles.kpiGold}`}>{formatTnd(ordStats.revenueTnd, "fr")}</span>
                </div>
              </div>
            )}

            <div className={styles.chipRow}>
              {(["all", "pending", "confirmed", "shipped", "delivered", "cancelled"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`${styles.filterChip} ${orderFilter === st ? styles.filterChipActive : ""}`}
                  onClick={() => setOrderFilter(st)}
                >
                  {st === "all" ? "Toutes" : translateOrderStatus(st, "fr")}
                </button>
              ))}
            </div>

            <div className={styles.ordersList}>
              {filteredOrders.length === 0 ? (
                <p style={{ color: "var(--text-muted)", paddingBlock: 32, textAlign: "center" }}>
                  Aucune commande dans cette catégorie.
                </p>
              ) : (
                filteredOrders.map((order) => (
                  <article key={order.id} className={styles.orderCard}>
                    <div className={styles.orderTop}>
                      <div>
                        <span className={styles.orderCode}>{order.order_code}</span>
                        <p className={styles.orderDate}>{order.created_at}</p>
                      </div>
                      <select
                        aria-label={`Statut commande ${order.order_code}`}
                        value={order.status}
                        onChange={(e) => handleOrderStatusChange(order.id, e.target.value as OrderStatus)}
                        className={styles.fieldSelect}
                      >
                        <option value="pending">En attente</option>
                        <option value="confirmed">Confirmée</option>
                        <option value="shipped">Expédiée</option>
                        <option value="delivered">Livrée</option>
                        <option value="cancelled">Annulée (restitue le stock)</option>
                      </select>
                    </div>

                    <div className={styles.orderGrid}>
                      <div className={styles.orderCustomer}>
                        <p>
                          <strong>{order.customer_name}</strong>
                        </p>
                        <p>
                          <a href={`tel:${order.customer_phone}`} style={{ color: "var(--accent-champagne)" }}>
                            {order.customer_phone}
                          </a>
                        </p>
                        <p>
                          {order.address}, {order.city} — <strong>{order.governorate}</strong>
                        </p>
                        {order.note && (
                          <p style={{ marginTop: 6, color: "var(--text-muted)", fontStyle: "italic" }}>
                            Note : {order.note}
                          </p>
                        )}
                      </div>

                      <div className={styles.orderItems}>
                        {order.items.map((item) => (
                          <div key={item.id} className={styles.orderItemRow}>
                            <span>
                              <strong>{item.product_code}</strong> · {item.product_name} ({item.size === "50ml" ? "50 ml" : "100 ml"}) ×{" "}
                              {item.quantity}
                              {item.gift_wrap ? " 🎁" : ""}
                            </span>
                            <span style={{ color: "var(--accent-champagne)" }}>
                              {formatTnd(item.unit_price * item.quantity, "fr")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={styles.orderFooter}>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        Paiement à la livraison · Livraison : {order.delivery_fee === 0 ? "Offerte" : formatTnd(order.delivery_fee, "fr")}
                      </span>
                      <span style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--accent-champagne)" }}>
                        Total : {formatTnd(order.total, "fr")}
                      </span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className={styles.modalBackdrop} onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <form className={styles.modalCard} onSubmit={handleSaveModal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {form.id ? `Modifier ${form.code}` : "Nouveau parfum"}
              </h2>
              <button type="button" className={styles.iconAction} onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Code *</label>
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="OV-13"
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Nom OVERA *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Oud Velours"
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Inspiré de *</label>
                  <input
                    required
                    value={form.inspired_by}
                    onChange={(e) => setForm({ ...form, inspired_by: e.target.value })}
                    placeholder="Oud Wood"
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Maison d&apos;origine *</label>
                  <input
                    required
                    value={form.inspired_brand}
                    onChange={(e) => setForm({ ...form, inspired_brand: e.target.value })}
                    placeholder="Tom Ford"
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Genre</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                    className={styles.fieldSelect}
                  >
                    <option value="homme">Homme</option>
                    <option value="femme">Femme</option>
                    <option value="unisexe">Unisexe</option>
                  </select>
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Famille olfactive</label>
                  <select
                    value={form.family}
                    onChange={(e) => setForm({ ...form, family: e.target.value as ScentFamily })}
                    className={styles.fieldSelect}
                  >
                    <option value="boise">Boisé</option>
                    <option value="frais">Frais</option>
                    <option value="floral">Floral</option>
                    <option value="oriental">Oriental</option>
                    <option value="epice">Épicé</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Prix 50 ml (DT)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.price_50ml}
                    onChange={(e) => setForm({ ...form, price_50ml: Number(e.target.value) })}
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Stock 50 ml</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock_50ml}
                    onChange={(e) => setForm({ ...form, stock_50ml: Number(e.target.value) })}
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Prix 100 ml (DT)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.price_100ml}
                    onChange={(e) => setForm({ ...form, price_100ml: Number(e.target.value) })}
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Stock 100 ml</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock_100ml}
                    onChange={(e) => setForm({ ...form, stock_100ml: Number(e.target.value) })}
                    className={styles.fieldInput}
                  />
                </div>

                <div className={`${styles.field} ${styles.formFull}`}>
                  <label className={styles.fieldLabel}>Image studio</label>
                  <div className={styles.presetRow}>
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        className={`${styles.presetBtn} ${
                          form.image_url === preset.url ? styles.presetBtnActive : ""
                        }`}
                        onClick={() => setForm({ ...form, image_url: preset.url })}
                      >
                        <Image src={preset.url} alt={preset.label} width={28} height={28} className={styles.presetImg} />
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`${styles.field} ${styles.formFull}`}>
                  <label className={styles.fieldLabel}>Accords (3 max, séparés par virgule)</label>
                  <input
                    value={form.accords}
                    onChange={(e) => setForm({ ...form, accords: e.target.value })}
                    placeholder="boise, ambre, epice"
                    className={styles.fieldInput}
                  />
                </div>

                <div className={`${styles.field} ${styles.formFull}`}>
                  <label className={styles.fieldLabel}>Description (FR)</label>
                  <textarea
                    value={form.description_fr}
                    onChange={(e) => setForm({ ...form, description_fr: e.target.value })}
                    className={styles.fieldTextarea}
                  />
                </div>

                <div className={`${styles.field} ${styles.formFull}`}>
                  <label className={styles.fieldLabel}>Description (EN)</label>
                  <textarea
                    value={form.description_en}
                    onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                    className={styles.fieldTextarea}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Notes de tête</label>
                  <input
                    value={form.notes_top_fr}
                    onChange={(e) => setForm({ ...form, notes_top_fr: e.target.value })}
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Notes de cœur</label>
                  <input
                    value={form.notes_heart_fr}
                    onChange={(e) => setForm({ ...form, notes_heart_fr: e.target.value })}
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Notes de fond</label>
                  <input
                    value={form.notes_base_fr}
                    onChange={(e) => setForm({ ...form, notes_base_fr: e.target.value })}
                    className={styles.fieldInput}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Concentration (%) / Tenue (h)</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <input
                      type="number"
                      min={10}
                      max={50}
                      value={form.concentration_pct}
                      onChange={(e) => setForm({ ...form, concentration_pct: Number(e.target.value) })}
                      className={styles.fieldInput}
                    />
                    <input
                      type="number"
                      min={2}
                      max={24}
                      value={form.longevity_hours}
                      onChange={(e) => setForm({ ...form, longevity_hours: Number(e.target.value) })}
                      className={styles.fieldInput}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.checkboxRow}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  />
                  Visible en boutique
                </label>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={form.is_bestseller}
                    onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
                  />
                  Best-seller
                </label>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={form.is_new}
                    onChange={(e) => setForm({ ...form, is_new: e.target.checked })}
                  />
                  Nouveau
                </label>
              </div>

              {formError && <div className={styles.errorBox}>{formError}</div>}
            </div>

            <div className={styles.modalFooter}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
                Annuler
              </button>
              <button type="submit" disabled={formSaving} className="btn btn-champagne btn-sm">
                {formSaving ? "Sauvegarde..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {feedback && (
        <div className="overa-toast" role="status">
          <Check size={16} color="var(--accent-champagne)" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
}
