// app/api/sertifika/route.ts
// Sertifikalar SUNUCUDA verilir (Hafta 11 — Bozuk Erişim Denetimi).
//   GET               → oturumdaki kullanıcının sertifikaları
//   POST { slug }     → sunucudaki ilerleme kaydında kursun BÜTÜN adımları tamamsa
//                       sertifika verilir (aynı kurs için tekrar çağrılırsa aynı sertifika döner)
// Tarayıcının "kursu bitirdim" demesi yetmez; karar sunucudaki kayda göre verilir.
import { NextRequest, NextResponse } from "next/server";
import { csrfKontrol, hizSiniri } from "@/app/lib/guvenlik";
import { girisGerekli } from "@/app/lib/kullaniciHesap";
import { ilerlemeOku, sertifikaOzeti, sertifikalariOku, sertifikaVer } from "@/app/lib/ilerlemeDepo";
import { kursAdimlari, kursBul } from "@/app/kurslar/kursIcerik";

export const dynamic = "force-dynamic";

export async function GET() {
  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  const liste = await sertifikalariOku(hesap.id);
  return NextResponse.json(
    { success: true, data: liste.map(sertifikaOzeti) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const red = csrfKontrol(req) ?? hizSiniri(req, "sertifika", 20, 60 * 1000);
  if (red) return red;

  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  let slug = "";
  try {
    slug = String((await req.json())?.slug ?? "");
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const kurs = /^[a-z0-9-]{1,80}$/.test(slug) ? kursBul(slug) : undefined;
  if (!kurs) return NextResponse.json({ success: false, error: "Kurs bulunamadı." }, { status: 404 });

  const tamamlanan = await ilerlemeOku(hesap.id, slug);
  const adimlar = kursAdimlari(kurs);
  const eksik = adimlar.filter((a) => !tamamlanan.includes(a.id)).length;
  if (adimlar.length === 0 || eksik > 0) {
    // Kimlik var ama bu işlem için yetki (kursu bitirmiş olmak) yok → 403
    return NextResponse.json(
      { success: false, error: `Sertifika için ${eksik} adım daha tamamlanmalı.` },
      { status: 403 }
    );
  }

  const sertifika = await sertifikaVer({
    hesapId: hesap.id,
    ad: hesap.ad,
    slug,
    kurs: kurs.baslik,
    kategori: kurs.kategori,
    egitmen: kurs.egitmen,
    unvan: kurs.unvan,
  });
  return NextResponse.json({ success: true, data: sertifikaOzeti(sertifika) });
}
