// DOSYA YOLU: app/api/admin/sifre/route.ts
// app/api/admin/sifre/route.ts
// Admin panelindeki "Şifre Değiştir" formu buraya gönderir.
import { NextRequest, NextResponse } from "next/server";
import {
  adminSifresiDogruMu,
  adminSifresiniKaydet,
  oturumAc,
  yetkiKontrol,
} from "@/app/lib/adminOturum";
import { cokFazlaIstek, csrfKontrol, denemeKaydet, istemciIp, kilitKalanSn } from "@/app/lib/guvenlik";

export const dynamic = "force-dynamic";

function sifreSorunu(s: string): string | null {
  if (s.length < 8) return "Yeni şifre en az 8 karakter olmalı.";
  if (s.length > 128) return "Yeni şifre en fazla 128 karakter olabilir.";
  const puan = [
    /[a-zçğıöşü]/.test(s) && /[A-ZÇĞİÖŞÜ]/.test(s),
    /\d/.test(s),
    /[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(s),
  ].filter(Boolean).length;
  if (puan < 2) return "Yeni şifre büyük/küçük harf, rakam veya sembolden en az ikisini içermeli.";
  return null;
}

export async function PUT(req: NextRequest) {
  const csrf = csrfKontrol(req);
  if (csrf) return csrf;

  const red = await yetkiKontrol();
  if (red) return red;

  // Mevcut şifre alanı da kaba kuvvete karşı sınırlandırılır.
  const anahtar = `admin-sifre:${istemciIp(req)}`;
  const kalanSn = kilitKalanSn(anahtar);
  if (kalanSn) return cokFazlaIstek(kalanSn);

  let eskiSifre: unknown, yeniSifre: unknown;
  try {
    ({ eskiSifre, yeniSifre } = await req.json());
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  if (typeof eskiSifre !== "string" || typeof yeniSifre !== "string") {
    return NextResponse.json({ success: false, error: "Şifre alanları eksik." }, { status: 400 });
  }

  if (!(await adminSifresiDogruMu(eskiSifre))) {
    denemeKaydet(anahtar, 5, 15 * 60 * 1000);
    return NextResponse.json({ success: false, error: "Mevcut şifre yanlış." }, { status: 400 });
  }

  if (eskiSifre === yeniSifre) {
    return NextResponse.json({ success: false, error: "Yeni şifre eskisiyle aynı olamaz." }, { status: 400 });
  }

  const sorun = sifreSorunu(yeniSifre);
  if (sorun) {
    return NextResponse.json({ success: false, error: sorun }, { status: 400 });
  }

  try {
    await adminSifresiniKaydet(yeniSifre);
  } catch {
    return NextResponse.json(
      { success: false, error: "Şifre kaydedilemedi (sunucu dosyaya yazamıyor)." },
      { status: 500 }
    );
  }

  await oturumAc(); // oturum süresini tazele
  return NextResponse.json({ success: true });
}