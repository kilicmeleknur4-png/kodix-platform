import { NextResponse } from "next/server";
import { oturumdakiHesap, ozet } from "@/app/lib/kullaniciHesap";

export const dynamic = "force-dynamic";

export async function GET() {
  const hesap = await oturumdakiHesap();
  if (!hesap) return NextResponse.json({ success: false }, { status: 401 });
  return NextResponse.json(
    { success: true, data: ozet(hesap) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
