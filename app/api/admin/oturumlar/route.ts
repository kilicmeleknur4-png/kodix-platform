// app/api/admin/oturumlar/route.ts
// Admin paneli "Giriş / çıkış kayıtları" listesi buradan okur.
import { NextResponse } from "next/server";
import { oturumKayitlariniOku } from "@/app/lib/kullaniciDepo";
import { adminMi } from "@/app/lib/adminOturum";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await adminMi(req))) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: await oturumKayitlariniOku() });
}