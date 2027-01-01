import { NextRequest, NextResponse } from "next/server";
import { CART_COOKIE_NAME } from "@/lib/cookies";
import { OrderValidationError, createCodOrder } from "@/lib/orders";
import type { CartCookieItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customer_name?: string;
      customer_phone?: string;
      governorate?: string;
      city?: string;
      address?: string;
      note?: string;
      items?: CartCookieItem[];
    };

    const order = createCodOrder({
      customer_name: body.customer_name || "",
      customer_phone: body.customer_phone || "",
      governorate: body.governorate || "",
      city: body.city || "",
      address: body.address || "",
      note: body.note || "",
      items: Array.isArray(body.items) ? body.items : [],
    });

    const response = NextResponse.json({ order }, { status: 201 });
    response.cookies.set(CART_COOKIE_NAME, encodeURIComponent("[]"), {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return response;
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("POST /api/orders failed:", err);
    return NextResponse.json({ error: "Impossible d'enregistrer la commande." }, { status: 500 });
  }
}
