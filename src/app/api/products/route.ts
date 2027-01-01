import { NextRequest, NextResponse } from "next/server";
import { getProductsByIds, listProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const idsParam = sp.get("ids");
    if (idsParam) {
      const ids = idsParam
        .split(",")
        .map((v) => Number(v.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
      const products = getProductsByIds(ids).filter((p) => p.is_active);
      return NextResponse.json({ products });
    }

    const sizeParam = sp.get("size");
    const sizeInStock = sizeParam === "50ml" || sizeParam === "100ml" ? sizeParam : undefined;

    const products = listProducts({
      gender: sp.get("gender") || undefined,
      family: sp.get("family") || undefined,
      query: sp.get("q") || undefined,
      sort: sp.get("sort") || undefined,
      sizeInStock,
      activeOnly: true,
    });

    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/products failed:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
