import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getOrderStats, listOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const status = req.nextUrl.searchParams.get("status") || undefined;
  return NextResponse.json({
    orders: listOrders(status),
    stats: getOrderStats(),
  });
}
