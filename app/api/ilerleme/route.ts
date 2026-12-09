// app/api/ilerleme/route.ts
// Kurs ilerlemesi SUNUCUDA tutulur ve doğrulanır (Hafta 10, 11).
//   GET  ?slug=...                      → oturumdaki kullanıcının o kurstaki tamamlanan adımları
//   POST { slug, adimId, cevap }        → cevap sunucuda kontrol edilir; doğruysa adım kaydedilir
// Hangi kullanıcının ilerlemesinin okunacağı/yazılacağı istekten DEĞİL, oturumdan
// belirlenir; başkasının ilerlemesi okunamaz veya değiştirilemez (IDOR/BOLA).
import { NextRequest, NextResponse } from "next/server";
import { csrfKontrol, hizSiniri } from "@/app/lib/guvenlik";
import { girisGerekli } from "@/app/lib/kullaniciHesap";
import { adimTamamla, ilerlemeOku } from "@/app/lib/ilerlemeDepo";
import { cevapDogruMu, kursAdimlari, kursBul } from "@/app/kurslar/kursIcerik";

export const dynamic = "force-dynamic";

const SLUG_KALIBI = /^[a-z0-9-]{1,80}$/;

function hata(mesaj: string, durum: number) {
  return NextResponse.json({ success: false, error: mesaj }, { status: durum });
}

export async function GET(req: NextRequest) {
  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  if (!SLUG_KALIBI.test(slug) || !kursBul(slug)) return hata("Kurs bulunamadı.", 404);

  return NextResponse.json(
    { success: true, data: { tamamlanan: await ilerlemeOku(hesap.id, slug) } },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const red = csrfKontrol(req) ?? hizSiniri(req, "ilerleme", 60, 60 * 1000);
  if (red) return red;

  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  let govde: Record<string, unknown>;
  try {
    govde = await req.json();
  } catch {
    return hata("Geçersiz istek.", 400);
  }

  const slug = String(govde.slug ?? "");
  const adimId = Number(govde.adimId);
  const cevap = govde.cevap;

  const kurs = SLUG_KALIBI.test(slug) ? kursBul(slug) : undefined;
  if (!kurs) return hata("Kurs bulunamadı.", 404);

  const adimlar = kursAdimlari(kurs);
  const adim = adimlar.find((a) => a.id === adimId);
  if (!adim) return hata("Adım bulunamadı.", 404);

  if (typeof cevap !== "string" || cevap.length > 20000) return hata("Geçersiz cevap.", 400);

  // Doğruluk kararını SUNUCU verir; tarayıcının "doğru" demesine güvenilmez.
  if (!cevapDogruMu(adim, cevap)) {
    return NextResponse.json({
      success: true,
      data: { dogru: false, tamamlanan: await ilerlemeOku(hesap.id, slug) },
    });
  }

  const tamamlanan = await adimTamamla(hesap.id, slug, adim.id);
  const kursTamam = adimlar.every((a) => tamamlanan.includes(a.id));
  return NextResponse.json({ success: true, data: { dogru: true, tamamlanan, kursTamam } });
}
