// app/api/auth/giris/route.ts
// E-posta + şifre ile giriş. Başarılıysa HttpOnly oturum çerezi verilir.
import { NextRequest, NextResponse } from "next/server";
import {
  cokFazlaIstek,
  csrfKontrol,
  denemeKaydet,
  denemeSifirla,
  hizSiniri,
  istemciIp,
  kilitKalanSn,
} from "@/app/lib/guvenlik";
import { kimlikDogrula, oturumAc, ozet } from "@/app/lib/kullaniciHesap";
import { olayKaydet } from "@/app/lib/kullaniciDepo";

export const dynamic = "force-dynamic";

// Kaba kuvvet koruması (Hafta 4): aynı IP + e-posta için 15 dakikada 5 hatalı deneme → 15 dakika kilit.
const MAKS_DENEME = 5;
const PENCERE_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  const red = csrfKontrol(req) ?? hizSiniri(req, "giris-genel", 30, 60 * 1000);
  if (red) return red;

  let email = "";
  let sifre: unknown;
  try {
    const govde = await req.json();
    email = String(govde?.email ?? "").trim().toLowerCase().slice(0, 120);
    sifre = govde?.sifre;
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  if (!email || typeof sifre !== "string" || !sifre || sifre.length > 128) {
    return NextResponse.json({ success: false, error: "E-posta ve şifre gerekli." }, { status: 400 });
  }

  const anahtar = `giris:${istemciIp(req)}:${email}`;
  const kalanSn = kilitKalanSn(anahtar);
  if (kalanSn) return cokFazlaIstek(kalanSn);

  const hesap = await kimlikDogrula(email, sifre);
  if (!hesap) {
    denemeKaydet(anahtar, MAKS_DENEME, PENCERE_MS);
    const kilit = kilitKalanSn(anahtar);
    if (kilit) return cokFazlaIstek(kilit);
    // Kayıtlı olmayan e-posta ve yanlış şifre için AYNI ileti (kullanıcı adı tespitini önler)
    return NextResponse.json({ success: false, error: "E-posta veya şifre hatalı." }, { status: 401 });
  }

  denemeSifirla(anahtar);
  await oturumAc(hesap);
  await olayKaydet("giris", hesap.email, hesap.ad, hesap.rol).catch(() => undefined);

  // Rol bilgisi istemciye SUNUCUDAN gider; istemci kendi rolünü belirleyemez.
  return NextResponse.json({ success: true, data: ozet(hesap) });
}
