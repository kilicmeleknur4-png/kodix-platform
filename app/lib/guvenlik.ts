import { NextResponse } from "next/server";

type Kayit = { sayi: number; baslangic: number; kilitBitis: number };
const kayitlar = new Map<string, Kayit>();

export function istemciIp(req: Request): string {
  const ileri = req.headers.get("x-forwarded-for");
  if (ileri) return ileri.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "yerel";
}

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

export function denemeSifirla(anahtar: string) {
  kayitlar.delete(anahtar);
}

export function cokFazlaIstek(kalanSn: number, mesaj?: string) {
  const dk = Math.ceil(kalanSn / 60);
  return NextResponse.json(
    { success: false, error: mesaj ?? `Çok fazla deneme yaptınız. Lütfen ${dk} dakika sonra tekrar deneyin.` },
    { status: 429, headers: { "Retry-After": String(kalanSn) } }
  );
}

export function hizSiniri(req: Request, ad: string, sinir: number, pencereMs: number) {
  const anahtar = `${ad}:${istemciIp(req)}`;
  const kalan = kilitKalanSn(anahtar);
  if (kalan) return cokFazlaIstek(kalan, "Çok fazla istek gönderildi. Lütfen biraz sonra tekrar deneyin.");
  denemeKaydet(anahtar, sinir, pencereMs);
  return null;
}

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

export function csrfKontrol(req: Request) {
  if (ayniKokenMi(req)) return null;
  return NextResponse.json(
    { success: false, error: "İstek reddedildi (geçersiz kaynak)." },
    { status: 403 }
  );
}