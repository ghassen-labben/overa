import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getOrderStats, listOrders } from "@/lib/orders";
import { getInventoryStats, listProducts } from "@/lib/products";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administration — Inventaire & Commandes",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialProducts={authenticated ? listProducts({ activeOnly: false }) : []}
      initialInventoryStats={authenticated ? getInventoryStats() : null}
      initialOrders={authenticated ? listOrders() : []}
      initialOrderStats={authenticated ? getOrderStats() : null}
      isProduction={process.env.NODE_ENV === "production"}
    />
  );
}
