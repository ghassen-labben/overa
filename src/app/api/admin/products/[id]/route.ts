import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteProduct, getInventoryStats, updateProduct } from "@/lib/products";
import type { ProductInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  try {
    const patch = (await req.json()) as Partial<ProductInput>;
    const updated = updateProduct(numericId, patch);
    if (!updated) {
      return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    }
    return NextResponse.json({ product: updated, stats: getInventoryStats() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("UNIQUE")) {
      return NextResponse.json({ error: "Ce code ou slug est déjà utilisé." }, { status: 409 });
    }
    console.error("PATCH /api/admin/products/[id] failed:", err);
    return NextResponse.json({ error: "Erreur de mise à jour." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  const deleted = deleteProduct(numericId);
  if (!deleted) {
    return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, stats: getInventoryStats() });
}
