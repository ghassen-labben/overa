import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getAdminCookieOptions,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    if (!verifyAdminPassword(body.password || "")) {
      return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
    }

    const forwardedProto = req.headers.get("x-forwarded-proto");
    const isHttps = forwardedProto === "https" || req.nextUrl.protocol === "https:";
    const token = createAdminSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, token, getAdminCookieOptions(isHttps));
    return res;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}
