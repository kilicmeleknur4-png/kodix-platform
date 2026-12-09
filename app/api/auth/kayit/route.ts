// app/api/auth/kayit/route.ts
// Yeni hesap oluşturur. Bütün kontroller SUNUCUDA yapılır; tarayıcıdaki
// kontroller sadece kullanıcıya kolaylık içindir (Hafta 6).
import { NextRequest, NextResponse } from "next/server";
import { csrfKontrol, hizSiniri } from "@/app/lib/guvenlik";
import { adDogrula, EMAIL_KALIBI, hesapOlustur, sifreSorunu } from "@/app/lib/kullaniciHesap";
import { olayKaydet } from "@/app/lib/kullaniciDepo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Başka siteden gönderilen istekleri ve toplu hesap açmayı engelle
  const red = csrfKontrol(req) ?? hizSiniri(req, "kayit", 5, 15 * 60 * 1000);
  if (red) return red;

  let govde: Record<string, unknown>;
  try {
    govde = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  // Yalnızca beklenen alanlar okunur; "rol" gibi fazladan alanlar yok sayılır.
  const ad = adDogrula(govde.ad);
  if (typeof ad !== "string") return NextResponse.json({ success: false, error: ad.hata }, { status: 400 });

  const email = String(govde.email ?? "").trim().toLowerCase();
  if (email.length > 120 || !EMAIL_KALIBI.test(email)) {
    return NextResponse.json({ success: false, error: "Geçerli bir e-posta adresi girin." }, { status: 400 });
  }

  const sifre = govde.sifre;
  if (typeof sifre !== "string") {
    return NextResponse.json({ success: false, error: "Şifre gerekli." }, { status: 400 });
  }
  const sorun = sifreSorunu(sifre);
  if (sorun) return NextResponse.json({ success: false, error: sorun }, { status: 400 });

  try {
    const hesap = await hesapOlustur(ad, email, sifre);
    if (!hesap) {
      return NextResponse.json({ success: false, error: "Bu e-posta ile zaten bir hesap var." }, { status: 409 });
    }
    await olayKaydet("kayit", hesap.email, hesap.ad, hesap.rol).catch(() => undefined);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (e) {
    console.error("[auth/kayit]", e); // ayrıntı sunucu günlüğüne, kullanıcıya genel ileti
    return NextResponse.json({ success: false, error: "Kayıt sırasında bir hata oluştu." }, { status: 500 });
  }
}
