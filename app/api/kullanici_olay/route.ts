// DOSYA YOLU: app/api/kullanici_olay/route.ts
// app/api/kullanici_olay/route.ts
import { NextRequest, NextResponse } from "next/server";
import { olayKaydet, type Olay } from "@/app/lib/kullaniciDepo";
import { csrfKontrol, hizSiniri } from "@/app/lib/guvenlik";


const GECERLI_OLAYLAR: Olay[] = ["kayit", "giris", "cikis"];

export async function POST(req: NextRequest) {
  // GÜVENLİK: Başka sitelerden sahte kayıt yazılmasını ve toplu istekleri engelle.
  const red = csrfKontrol(req) ?? hizSiniri(req, "olay", 30, 60 * 1000);
  if (red) return red;

  try {
    const { olay, email, ad, rol } = await req.json();
    const e = String(email ?? "").trim().toLowerCase().slice(0, 120);
    const a = String(ad ?? "").trim().slice(0, 80);
    const r = rol === "egitmen" ? "egitmen" : "ogrenci";

    if (!GECERLI_OLAYLAR.includes(olay) || !/^\S+@\S+\.\S+$/.test(e)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    await olayKaydet(olay as Olay, e, a, r);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}