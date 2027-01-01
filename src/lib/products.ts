import { getDb } from "./db";
import type { Gender, InventoryStats, Occasion, Product, ProductInput, ScentFamily } from "./types";

interface ProductRow {
  id: number;
  slug: string;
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
  notes_top_en: string;
  notes_heart_fr: string;
  notes_heart_en: string;
  notes_base_fr: string;
  notes_base_en: string;
  occasions: string;
  intensity: number;
  longevity_hours: number;
  concentration_pct: number;
  image_url: string;
  price_50ml: number;
  stock_50ml: number;
  price_100ml: number;
  stock_100ml: number;
  is_bestseller: number;
  is_new: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

function safeJsonArray<T = string>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    name: row.name,
    inspired_by: row.inspired_by,
    inspired_brand: row.inspired_brand,
    gender: row.gender,
    family: row.family,
    accords: safeJsonArray<string>(row.accords),
    description_fr: row.description_fr,
    description_en: row.description_en,
    notes_top_fr: safeJsonArray<string>(row.notes_top_fr),
    notes_top_en: safeJsonArray<string>(row.notes_top_en),
    notes_heart_fr: safeJsonArray<string>(row.notes_heart_fr),
    notes_heart_en: safeJsonArray<string>(row.notes_heart_en),
    notes_base_fr: safeJsonArray<string>(row.notes_base_fr),
    notes_base_en: safeJsonArray<string>(row.notes_base_en),
    occasions: safeJsonArray<Occasion>(row.occasions),
    intensity: row.intensity,
    longevity_hours: row.longevity_hours,
    concentration_pct: row.concentration_pct,
    image_url: row.image_url,
    price_50ml: Number(row.price_50ml),
    stock_50ml: Number(row.stock_50ml),
    price_100ml: Number(row.price_100ml),
    stock_100ml: Number(row.stock_100ml),
    is_bestseller: Boolean(row.is_bestseller),
    is_new: Boolean(row.is_new),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export interface ProductFilters {
  gender?: string;
  family?: string;
  query?: string;
  sort?: string;
  activeOnly?: boolean;
  sizeInStock?: "50ml" | "100ml";
}

export function listProducts(filters: ProductFilters = {}): Product[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Record<string, string | number> = {};

  if (filters.activeOnly !== false) {
    clauses.push("is_active = 1");
  }

  if (filters.gender && ["homme", "femme", "unisexe"].includes(filters.gender)) {
    clauses.push("gender = @gender");
    params.gender = filters.gender;
  }

  if (filters.family && ["boise", "frais", "floral", "oriental", "epice"].includes(filters.family)) {
    clauses.push("family = @family");
    params.family = filters.family;
  }

  if (filters.sizeInStock === "50ml") {
    clauses.push("stock_50ml > 0");
  } else if (filters.sizeInStock === "100ml") {
    clauses.push("stock_100ml > 0");
  }

  if (filters.query && filters.query.trim()) {
    clauses.push(`(
      LOWER(name) LIKE @q OR
      LOWER(code) LIKE @q OR
      LOWER(inspired_by) LIKE @q OR
      LOWER(inspired_brand) LIKE @q OR
      LOWER(accords) LIKE @q OR
      LOWER(notes_top_fr) LIKE @q OR
      LOWER(notes_heart_fr) LIKE @q OR
      LOWER(notes_base_fr) LIKE @q OR
      LOWER(notes_top_en) LIKE @q OR
      LOWER(notes_heart_en) LIKE @q OR
      LOWER(notes_base_en) LIKE @q
    )`);
    params.q = `%${filters.query.trim().toLowerCase()}%`;
  }

  let orderBy = "is_bestseller DESC, is_new DESC, id ASC";
  if (filters.sort === "price_asc") orderBy = "price_50ml ASC, id ASC";
  else if (filters.sort === "price_desc") orderBy = "price_50ml DESC, id ASC";
  else if (filters.sort === "newest") orderBy = "is_new DESC, id DESC";
  else if (filters.sort === "code") orderBy = "code ASC";

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT * FROM products ${whereSql} ORDER BY ${orderBy}`).all(params) as ProductRow[];
  return rows.map(rowToProduct);
}

export function getProductBySlug(slug: string, includeInactive = false): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      includeInactive
        ? "SELECT * FROM products WHERE slug = ?"
        : "SELECT * FROM products WHERE slug = ? AND is_active = 1"
    )
    .get(slug) as ProductRow | undefined;
  return row ? rowToProduct(row) : null;
}

export function getProductById(id: number): Product | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as ProductRow | undefined;
  return row ? rowToProduct(row) : null;
}

export function getProductsByIds(ids: number[]): Product[] {
  const cleanIds = Array.from(new Set(ids.filter((id) => Number.isInteger(id) && id > 0)));
  if (cleanIds.length === 0) return [];
  const db = getDb();
  const placeholders = cleanIds.map(() => "?").join(",");
  const rows = db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`).all(...cleanIds) as ProductRow[];
  return rows.map(rowToProduct);
}

export function createProduct(input: ProductInput): Product {
  const db = getDb();
  const baseSlug = input.slug?.trim() ? slugify(input.slug) : slugify(`${input.code}-${input.name}`);
  let slug = baseSlug || `overa-${Date.now()}`;

  const existingSlug = db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
  if (existingSlug) {
    slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`;
  }

  const result = db
    .prepare(
      `INSERT INTO products (
        slug, code, name, inspired_by, inspired_brand, gender, family, accords,
        description_fr, description_en, notes_top_fr, notes_top_en,
        notes_heart_fr, notes_heart_en, notes_base_fr, notes_base_en,
        occasions, intensity, longevity_hours, concentration_pct, image_url,
        price_50ml, stock_50ml, price_100ml, stock_100ml,
        is_bestseller, is_new, is_active
      ) VALUES (
        @slug, @code, @name, @inspired_by, @inspired_brand, @gender, @family, @accords,
        @description_fr, @description_en, @notes_top_fr, @notes_top_en,
        @notes_heart_fr, @notes_heart_en, @notes_base_fr, @notes_base_en,
        @occasions, @intensity, @longevity_hours, @concentration_pct, @image_url,
        @price_50ml, @stock_50ml, @price_100ml, @stock_100ml,
        @is_bestseller, @is_new, @is_active
      )`
    )
    .run({
      slug,
      code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      inspired_by: input.inspired_by.trim(),
      inspired_brand: input.inspired_brand.trim(),
      gender: input.gender,
      family: input.family,
      accords: JSON.stringify(input.accords.slice(0, 3)),
      description_fr: input.description_fr.trim(),
      description_en: input.description_en.trim(),
      notes_top_fr: JSON.stringify(input.notes_top_fr),
      notes_top_en: JSON.stringify(input.notes_top_en),
      notes_heart_fr: JSON.stringify(input.notes_heart_fr),
      notes_heart_en: JSON.stringify(input.notes_heart_en),
      notes_base_fr: JSON.stringify(input.notes_base_fr),
      notes_base_en: JSON.stringify(input.notes_base_en),
      occasions: JSON.stringify(input.occasions),
      intensity: Math.min(5, Math.max(1, Math.round(input.intensity))),
      longevity_hours: Math.min(24, Math.max(2, Math.round(input.longevity_hours))),
      concentration_pct: Math.min(50, Math.max(10, Math.round(input.concentration_pct))),
      image_url: input.image_url.trim() || "/images/bottle_woody_amber.jpg",
      price_50ml: Math.max(1, Number(input.price_50ml)),
      stock_50ml: Math.max(0, Math.floor(Number(input.stock_50ml))),
      price_100ml: Math.max(1, Number(input.price_100ml)),
      stock_100ml: Math.max(0, Math.floor(Number(input.stock_100ml))),
      is_bestseller: input.is_bestseller ? 1 : 0,
      is_new: input.is_new ? 1 : 0,
      is_active: input.is_active === false ? 0 : 1,
    });

  return getProductById(Number(result.lastInsertRowid))!;
}

export function updateProduct(id: number, patch: Partial<ProductInput>): Product | null {
  const existing = getProductById(id);
  if (!existing) return null;
  const db = getDb();

  const next: Product = {
    ...existing,
    code: patch.code !== undefined ? patch.code.trim().toUpperCase() : existing.code,
    name: patch.name !== undefined ? patch.name.trim() : existing.name,
    slug: patch.slug !== undefined && patch.slug.trim() ? slugify(patch.slug) : existing.slug,
    inspired_by: patch.inspired_by !== undefined ? patch.inspired_by.trim() : existing.inspired_by,
    inspired_brand: patch.inspired_brand !== undefined ? patch.inspired_brand.trim() : existing.inspired_brand,
    gender: patch.gender ?? existing.gender,
    family: patch.family ?? existing.family,
    accords: patch.accords !== undefined ? patch.accords.slice(0, 3) : existing.accords,
    description_fr: patch.description_fr !== undefined ? patch.description_fr.trim() : existing.description_fr,
    description_en: patch.description_en !== undefined ? patch.description_en.trim() : existing.description_en,
    notes_top_fr: patch.notes_top_fr ?? existing.notes_top_fr,
    notes_top_en: patch.notes_top_en ?? existing.notes_top_en,
    notes_heart_fr: patch.notes_heart_fr ?? existing.notes_heart_fr,
    notes_heart_en: patch.notes_heart_en ?? existing.notes_heart_en,
    notes_base_fr: patch.notes_base_fr ?? existing.notes_base_fr,
    notes_base_en: patch.notes_base_en ?? existing.notes_base_en,
    occasions: patch.occasions ?? existing.occasions,
    intensity:
      patch.intensity !== undefined ? Math.min(5, Math.max(1, Math.round(patch.intensity))) : existing.intensity,
    longevity_hours:
      patch.longevity_hours !== undefined
        ? Math.min(24, Math.max(2, Math.round(patch.longevity_hours)))
        : existing.longevity_hours,
    concentration_pct:
      patch.concentration_pct !== undefined
        ? Math.min(50, Math.max(10, Math.round(patch.concentration_pct)))
        : existing.concentration_pct,
    image_url: patch.image_url !== undefined ? patch.image_url.trim() || existing.image_url : existing.image_url,
    price_50ml: patch.price_50ml !== undefined ? Math.max(1, Number(patch.price_50ml)) : existing.price_50ml,
    stock_50ml:
      patch.stock_50ml !== undefined ? Math.max(0, Math.floor(Number(patch.stock_50ml))) : existing.stock_50ml,
    price_100ml: patch.price_100ml !== undefined ? Math.max(1, Number(patch.price_100ml)) : existing.price_100ml,
    stock_100ml:
      patch.stock_100ml !== undefined ? Math.max(0, Math.floor(Number(patch.stock_100ml))) : existing.stock_100ml,
    is_bestseller: patch.is_bestseller ?? existing.is_bestseller,
    is_new: patch.is_new ?? existing.is_new,
    is_active: patch.is_active ?? existing.is_active,
  };

  db.prepare(
    `UPDATE products SET
      slug = @slug,
      code = @code,
      name = @name,
      inspired_by = @inspired_by,
      inspired_brand = @inspired_brand,
      gender = @gender,
      family = @family,
      accords = @accords,
      description_fr = @description_fr,
      description_en = @description_en,
      notes_top_fr = @notes_top_fr,
      notes_top_en = @notes_top_en,
      notes_heart_fr = @notes_heart_fr,
      notes_heart_en = @notes_heart_en,
      notes_base_fr = @notes_base_fr,
      notes_base_en = @notes_base_en,
      occasions = @occasions,
      intensity = @intensity,
      longevity_hours = @longevity_hours,
      concentration_pct = @concentration_pct,
      image_url = @image_url,
      price_50ml = @price_50ml,
      stock_50ml = @stock_50ml,
      price_100ml = @price_100ml,
      stock_100ml = @stock_100ml,
      is_bestseller = @is_bestseller,
      is_new = @is_new,
      is_active = @is_active,
      updated_at = datetime('now')
    WHERE id = @id`
  ).run({
    id,
    slug: next.slug,
    code: next.code,
    name: next.name,
    inspired_by: next.inspired_by,
    inspired_brand: next.inspired_brand,
    gender: next.gender,
    family: next.family,
    accords: JSON.stringify(next.accords),
    description_fr: next.description_fr,
    description_en: next.description_en,
    notes_top_fr: JSON.stringify(next.notes_top_fr),
    notes_top_en: JSON.stringify(next.notes_top_en),
    notes_heart_fr: JSON.stringify(next.notes_heart_fr),
    notes_heart_en: JSON.stringify(next.notes_heart_en),
    notes_base_fr: JSON.stringify(next.notes_base_fr),
    notes_base_en: JSON.stringify(next.notes_base_en),
    occasions: JSON.stringify(next.occasions),
    intensity: next.intensity,
    longevity_hours: next.longevity_hours,
    concentration_pct: next.concentration_pct,
    image_url: next.image_url,
    price_50ml: next.price_50ml,
    stock_50ml: next.stock_50ml,
    price_100ml: next.price_100ml,
    stock_100ml: next.stock_100ml,
    is_bestseller: next.is_bestseller ? 1 : 0,
    is_new: next.is_new ? 1 : 0,
    is_active: next.is_active ? 1 : 0,
  });

  return getProductById(id);
}

export function deleteProduct(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getInventoryStats(): InventoryStats {
  const products = listProducts({ activeOnly: false });
  let totalUnits50ml = 0;
  let totalUnits100ml = 0;
  let lowStockVariants = 0;
  let outOfStockVariants = 0;
  let activeProducts = 0;
  let inventoryValueTnd = 0;

  for (const p of products) {
    if (p.is_active) activeProducts += 1;
    totalUnits50ml += p.stock_50ml;
    totalUnits100ml += p.stock_100ml;
    inventoryValueTnd += p.stock_50ml * p.price_50ml + p.stock_100ml * p.price_100ml;

    if (p.stock_50ml === 0) outOfStockVariants += 1;
    else if (p.stock_50ml <= 5) lowStockVariants += 1;

    if (p.stock_100ml === 0) outOfStockVariants += 1;
    else if (p.stock_100ml <= 5) lowStockVariants += 1;
  }

  return {
    totalProducts: products.length,
    activeProducts,
    totalUnits50ml,
    totalUnits100ml,
    totalUnits: totalUnits50ml + totalUnits100ml,
    lowStockVariants,
    outOfStockVariants,
    inventoryValueTnd,
  };
}
