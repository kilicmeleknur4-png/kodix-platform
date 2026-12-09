// app/api/admin/olay/route.ts
// POST: Yöneticinin panel giriş/çıkışını "Giriş / Çıkış Kayıtları"na yazar.
// GET : Teşhis. Kayıt dosyası nerede, okunuyor mu, yazılabiliyor mu?
import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { adminMi } from "@/app/lib/adminOturum";
import { olayKaydet } from "@/app/lib/kullaniciDepo";
import { csrfKontrol } from "@/app/lib/guvenlik";

export const dynamic = "force-dynamic";

const YONETICI_EMAIL = "yonetici@kodix.local";

// GÜVENLİK (Hafta 10): Hata yanıtında iç ayrıntı (tam dosya yolu, hata metni) sızdırılmaz.
// Yalnızca kısa hata kodu (ör. EACCES) döner; ayrıntı sunucu günlüğüne yazılır.
function hataMetni(e: unknown) {
  console.error("[admin/olay]", e);
  return (e as NodeJS.ErrnoException)?.code || "BILINMEYEN_HATA";
}

export async function POST(req: Request) {
  const red = csrfKontrol(req);
  if (red) return red;
  if (!(await adminMi(req))) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 401 });
  }

  let olay: unknown;
  try {
    ({ olay } = await req.json());
  } catch {
    /* gövde yoksa aşağıda reddedilir */
  }

  if (olay !== "giris" && olay !== "cikis") {
    return NextResponse.json({ success: false, error: "Geçersiz olay" }, { status: 400 });
  }

  try {
    await olayKaydet(olay, YONETICI_EMAIL, "Yönetici", "admin");
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ success: false, error: `Kayıt yazılamadı: ${hataMetni(e)}` }, { status: 500 });
  }
}

export async function GET(req: Request) {
  if (!(await adminMi(req))) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 401 });
  }

  const klasor = path.join(process.cwd(), "data");
  const dosya = path.join(klasor, "oturum-kayitlari.json");
  // Tam sunucu yolu yerine proje içi göreli yol gösterilir.
  const sonuc: Record<string, unknown> = { klasor: "data/", dosya: "data/oturum-kayitlari.json" };

  // 1) Dosya okunuyor mu, kaç kayıt var, sonuncusu ne zaman?
  try {
    const metin = await fs.readFile(dosya, "utf-8");
    const liste = JSON.parse(metin.replace(/^﻿/, ""));
    sonuc.okuma = "tamam";
    sonuc.kayitSayisi = Array.isArray(liste) ? liste.length : 0;
    sonuc.sonKayit = Array.isArray(liste) && liste.length
      ? liste.reduce((en: string, k: { zaman?: string }) => (k?.zaman && k.zaman > en ? k.zaman : en), "")
      : null;
    sonuc.bomVar = metin.charCodeAt(0) === 0xfeff;
  } catch (e) {
    sonuc.okuma = `HATA: ${hataMetni(e)}`;
  }

  // 2) Klasöre yazılabiliyor mu?
  const deneme = path.join(klasor, `.yazma-testi-${Date.now()}.tmp`);
  try {
    await fs.mkdir(klasor, { recursive: true });
    await fs.writeFile(deneme, "ok", "utf-8");
    await fs.rm(deneme, { force: true });
    sonuc.yazma = "tamam";
  } catch (e) {
    sonuc.yazma = `HATA: ${hataMetni(e)}`;
  }

  return NextResponse.json({ success: true, data: sonuc });
}
