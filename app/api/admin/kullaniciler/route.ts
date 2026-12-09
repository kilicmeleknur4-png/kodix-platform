// DOSYA YOLU: app/api/admin/kullanicilar/route.ts
// app/api/admin/kullanicilar/route.ts
// Admin paneli "Kullanıcı Analitiği" tablosu buradan okur.
import { NextResponse } from "next/server";
import { kullanicilariOku } from "@/app/lib/kullaniciDepo";
import { adminMi } from "@/app/lib/adminOturum";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await adminMi(req))) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: await kullanicilariOku() });
}