// DOSYA YOLU: app/api/admin/kurslar/route.ts
// app/api/admin/kurslar/route.ts
// Admin paneli kurs listesini buradan okur ve yeni kursu buraya gönderir.
// GÜVENLİK:
//  - Her iki işlem de admin oturumu ister (yetki sunucuda kontrol edilir).
//  - POST'ta CSRF/köken denetimi yapılır.
//  - Gelen veri sunucuda doğrulanır (izin listesi, tip ve uzunluk kontrolü).
import { NextRequest, NextResponse } from "next/server";
import { adminMi } from "@/app/lib/adminOturum";
import { kurslariOku, kurslariYaz } from "@/app/lib/Kursdepo";
import { kursDogrula } from "@/app/lib/kursDogrula";
import { csrfKontrol } from "@/app/lib/guvenlik";

export const dynamic = "force-dynamic";

const yetkisiz = () => NextResponse.json({ success: false, error: "Yetkisiz." }, { status: 401 });

export async function GET() {
  if (!(await adminMi())) return yetkisiz();
  return NextResponse.json({ success: true, data: await kurslariOku() });
}

export async function POST(req: NextRequest) {
  const red = csrfKontrol(req);
  if (red) return red;
  if (!(await adminMi())) return yetkisiz();

  let govde: unknown;
  try {
    govde = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const sonuc = kursDogrula(govde, true);
  if ("hata" in sonuc) {
    return NextResponse.json({ success: false, error: sonuc.hata }, { status: 400 });
  }

  const liste = await kurslariOku();
  if (liste.some((k) => k.slug === sonuc.veri.slug)) {
    return NextResponse.json(
      { success: false, error: `"${sonuc.veri.slug}" slug'ı zaten kullanılıyor.` },
      { status: 409 }
    );
  }

  liste.unshift(sonuc.veri);
  await kurslariYaz(liste);
  return NextResponse.json({ success: true, data: sonuc.veri }, { status: 201 });
}