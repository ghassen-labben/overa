import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { OrderValidationError, getOrderStats, updateOrderStatus } from "@/lib/orders";
import { getInventoryStats, listProducts } from "@/lib/products";
import type { OrderStatus } from "@/lib/types";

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
    const body = (await req.json()) as { status?: OrderStatus };
    if (!body.status) {
      return NextResponse.json({ error: "Statut manquant." }, { status: 400 });
    }
    const order = updateOrderStatus(numericId, body.status);
    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }
    return NextResponse.json({
      order,
      orderStats: getOrderStats(),
      inventoryStats: getInventoryStats(),
      products: listProducts({ activeOnly: false }),
    });
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("PATCH /api/admin/orders/[id] failed:", err);
    return NextResponse.json({ error: "Impossible de modifier le statut." }, { status: 500 });
  }
}
