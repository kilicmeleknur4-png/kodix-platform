// DOSYA YOLU: app/api/admin/giris/route.ts
// app/api/admin/giris/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  adminSifresiAyarliMi,
  adminSifresiDogruMu,
  oturumAc,
  oturumGecerliMi,
  oturumKapat,
} from "@/app/lib/adminOturum";
import {
  cokFazlaIstek,
  csrfKontrol,
  denemeKaydet,
  denemeSifirla,
  istemciIp,
  kilitKalanSn,
} from "@/app/lib/guvenlik";

export const dynamic = "force-dynamic";

// Kaba kuvvet koruması: 15 dakika içinde 5 hatalı denemeden sonra 15 dakika kilit.
const MAKS_DENEME = 5;
const PENCERE_MS = 15 * 60 * 1000;

// Oturum açık mı kontrol et (GET)
export async function GET() {
  if (await oturumGecerliMi()) {
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false }, { status: 401 });
}

// Giriş Yap (POST)
export async function POST(req: NextRequest) {
  const red = csrfKontrol(req);
  if (red) return red;

  const anahtar = `admin-giris:${istemciIp(req)}`;
  const kalanSn = kilitKalanSn(anahtar);
  if (kalanSn) return cokFazlaIstek(kalanSn);

  if (!(await adminSifresiAyarliMi())) {
    return NextResponse.json(
      { success: false, error: "Admin şifresi ayarlanmamış. .env.local dosyasına ADMIN_PASSWORD ekleyin." },
      { status: 503 }
    );
  }

  let sifre: unknown;
  try {
    ({ sifre } = await req.json());
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  if (await adminSifresiDogruMu(sifre)) {
    denemeSifirla(anahtar);
    await oturumAc();
    return NextResponse.json({ success: true });
  }

  const { kalanHak } = denemeKaydet(anahtar, MAKS_DENEME, PENCERE_MS);
  if (kalanHak === 0) return cokFazlaIstek(kilitKalanSn(anahtar));

  return NextResponse.json(
    { success: false, error: `Şifre yanlış. Kalan deneme hakkı: ${kalanHak}` },
    { status: 401 }
  );
}

// Çıkış Yap (DELETE)
export async function DELETE(req: NextRequest) {
  const red = csrfKontrol(req);
  if (red) return red;
  await oturumKapat();
  return NextResponse.json({ success: true });
}