import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createProduct, getInventoryStats, listProducts } from "@/lib/products";
import type { ProductInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  return NextResponse.json({
    products: listProducts({ activeOnly: false }),
    stats: getInventoryStats(),
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<ProductInput>;
    if (!body.code?.trim() || !body.name?.trim() || !body.inspired_by?.trim() || !body.inspired_brand?.trim()) {
      return NextResponse.json(
        { error: "Code, nom, inspiration et maison sont obligatoires." },
        { status: 400 }
      );
    }

    const product = createProduct({
      code: body.code,
      name: body.name,
      slug: body.slug,
      inspired_by: body.inspired_by,
      inspired_brand: body.inspired_brand,
      gender: body.gender || "unisexe",
      family: body.family || "boise",
      accords: Array.isArray(body.accords) ? body.accords : ["boise", "ambre", "musque"],
      description_fr: body.description_fr || "Extrait de parfum haute tenue formulé pour le climat méditerranéen.",
      description_en: body.description_en || "High-concentration extrait de parfum crafted for long-lasting wear.",
      notes_top_fr: Array.isArray(body.notes_top_fr) ? body.notes_top_fr : [],
      notes_top_en: Array.isArray(body.notes_top_en) ? body.notes_top_en : [],
      notes_heart_fr: Array.isArray(body.notes_heart_fr) ? body.notes_heart_fr : [],
      notes_heart_en: Array.isArray(body.notes_heart_en) ? body.notes_heart_en : [],
      notes_base_fr: Array.isArray(body.notes_base_fr) ? body.notes_base_fr : [],
      notes_base_en: Array.isArray(body.notes_base_en) ? body.notes_base_en : [],
      occasions: Array.isArray(body.occasions) ? body.occasions : ["quotidien", "signature"],
      intensity: Number(body.intensity || 4),
      longevity_hours: Number(body.longevity_hours || 11),
      concentration_pct: Number(body.concentration_pct || 30),
      image_url: body.image_url || "/images/bottle_woody_amber.jpg",
      price_50ml: Number(body.price_50ml || 75),
      stock_50ml: Number(body.stock_50ml ?? 10),
      price_100ml: Number(body.price_100ml || 125),
      stock_100ml: Number(body.stock_100ml ?? 8),
      is_bestseller: Boolean(body.is_bestseller),
      is_new: Boolean(body.is_new ?? true),
      is_active: body.is_active !== false,
    });

    return NextResponse.json({ product, stats: getInventoryStats() }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("UNIQUE")) {
      return NextResponse.json({ error: "Ce code ou slug existe déjà." }, { status: 409 });
    }
    console.error("POST /api/admin/products failed:", err);
    return NextResponse.json({ error: "Impossible de créer le produit." }, { status: 500 });
  }
}
