// DOSYA YOLU: app/lib/guvenlik.ts
// app/lib/guvenlik.ts
// Sunucu tarafı ortak güvenlik yardımcıları:
//   1) Hız sınırı (rate limit)   → kaba kuvvet ve kötüye kullanıma karşı (Hafta 4)
//   2) Köken (Origin) denetimi    → CSRF'e karşı (Hafta 6)
// Not: Sayaçlar sunucu belleğinde tutulur. Sunucu yeniden başlarsa sıfırlanır;
// tek sunuculu bir proje için yeterlidir. Çok sunuculu ortamda Redis gibi
// paylaşılan bir depo gerekir.

import { NextResponse } from "next/server";

/* ========================= 1) HIZ SINIRI ========================= */

type Kayit = { sayi: number; baslangic: number; kilitBitis: number };
const kayitlar = new Map<string, Kayit>();

/** İsteği yapanın IP adresi (vekil/proxy arkasında x-forwarded-for gelir). */
export function istemciIp(req: Request): string {
  const ileri = req.headers.get("x-forwarded-for");
  if (ileri) return ileri.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "yerel";
}

/**
 * Bir anahtar (ör. "admin-giris:1.2.3.4") için deneme sayar.
 * Pencere içinde sınır aşılırsa anahtar `kilitMs` boyunca kilitlenir.
 */
export function denemeKaydet(anahtar: string, sinir: number, pencereMs: number, kilitMs = pencereMs) {
  const simdi = Date.now();
  let k = kayitlar.get(anahtar);
  if (!k || simdi - k.baslangic > pencereMs) {
    k = { sayi: 0, baslangic: simdi, kilitBitis: 0 };
  }
  k.sayi += 1;
  if (k.sayi >= sinir) k.kilitBitis = simdi + kilitMs;
  kayitlar.set(anahtar, k);
  return { kalanHak: Math.max(0, sinir - k.sayi) };
}

/** Anahtar kilitliyse kaç saniye kaldığını, değilse 0 döner. */
export function kilitKalanSn(anahtar: string): number {
  const k = kayitlar.get(anahtar);
  if (!k || !k.kilitBitis) return 0;
  const kalan = k.kilitBitis - Date.now();
  if (kalan <= 0) {
    kayitlar.delete(anahtar);
    return 0;
  }
  return Math.ceil(kalan / 1000);
}

/** Başarılı girişten sonra sayaç sıfırlanır. */
export function denemeSifirla(anahtar: string) {
  kayitlar.delete(anahtar);
}

/** 429 Too Many Requests yanıtı (Retry-After başlığıyla). */
export function cokFazlaIstek(kalanSn: number, mesaj?: string) {
  const dk = Math.ceil(kalanSn / 60);
  return NextResponse.json(
    { success: false, error: mesaj ?? `Çok fazla deneme yaptınız. Lütfen ${dk} dakika sonra tekrar deneyin.` },
    { status: 429, headers: { "Retry-After": String(kalanSn) } }
  );
}

/**
 * Basit hız sınırı: `pencereMs` içinde en fazla `sinir` istek.
 * Sınır aşıldıysa 429 yanıtı, aşılmadıysa null döner.
 */
export function hizSiniri(req: Request, ad: string, sinir: number, pencereMs: number) {
  const anahtar = `${ad}:${istemciIp(req)}`;
  const kalan = kilitKalanSn(anahtar);
  if (kalan) return cokFazlaIstek(kalan, "Çok fazla istek gönderildi. Lütfen biraz sonra tekrar deneyin.");
  denemeKaydet(anahtar, sinir, pencereMs);
  return null;
}

/* ========================= 2) CSRF / KÖKEN DENETİMİ ========================= */

/**
 * Durum değiştiren isteklerin (POST/PUT/DELETE) kendi sitemizden gelip gelmediğini
 * denetler. Tarayıcılar başka bir siteden gönderilen isteğe her zaman Origin
 * başlığını ekler ve bu başlık JavaScript ile değiştirilemez.
 *  - Origin varsa: sunucunun kendi adresiyle aynı olmalı.
 *  - Origin yoksa: Sec-Fetch-Site "cross-site" olmamalı.
 * Admin çerezindeki SameSite=Lax ile birlikte iki katmanlı CSRF koruması sağlar.
 */
export function ayniKokenMi(req: Request): boolean {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const origin = req.headers.get("origin");

  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return req.headers.get("sec-fetch-site") !== "cross-site";
}

/** Köken uyuşmazsa 403 yanıtı, uyuşuyorsa null döner. */
export function csrfKontrol(req: Request) {
  if (ayniKokenMi(req)) return null;
  return NextResponse.json(
    { success: false, error: "İstek reddedildi (geçersiz kaynak)." },
    { status: 403 }
  );
}