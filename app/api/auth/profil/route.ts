// app/api/auth/profil/route.ts
// Kullanıcının KENDİ adını günceller.
//  - Hangi hesabın güncelleneceği istemciden gelen bir id/e-postayla DEĞİL,
//    oturum çerezinden belirlenir → başkasının kaydı değiştirilemez (IDOR/BOLA, Hafta 11).
//  - Yalnızca "ad" alanı okunur; gövdeye "rol" veya "email" eklense de yazılmaz
//    (mass assignment, Hafta 10).
import { NextRequest, NextResponse } from "next/server";
import { csrfKontrol, hizSiniri } from "@/app/lib/guvenlik";
import { adDogrula, girisGerekli, hesapGuncelle, ozet } from "@/app/lib/kullaniciHesap";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest) {
  const red = csrfKontrol(req) ?? hizSiniri(req, "profil", 20, 60 * 1000);
  if (red) return red;

  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  let govde: Record<string, unknown>;
  try {
    govde = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const ad = adDogrula(govde.ad);
  if (typeof ad !== "string") return NextResponse.json({ success: false, error: ad.hata }, { status: 400 });

  const guncel = await hesapGuncelle(hesap.id, { ad });
  if (!guncel) return NextResponse.json({ success: false, error: "Hesap bulunamadı." }, { status: 404 });
  return NextResponse.json({ success: true, data: ozet(guncel) });
}
