// DOSYA YOLU: app/api/admin/kurslar/[slug]/route.ts
// app/api/admin/kurslar/[slug]/route.ts
// Admin panelinde kurs düzenleme (PUT) ve silme (DELETE).
// GÜVENLİK: CSRF/köken denetimi + sunucuda yetki kontrolü + veri doğrulama.
import { NextRequest, NextResponse } from "next/server";
import { adminMi } from "@/app/lib/adminOturum";
import { kurslariOku, kurslariYaz } from "@/app/lib/Kursdepo";
import { kursDogrula, SLUG_KALIBI } from "@/app/lib/kursDogrula";
import { csrfKontrol } from "@/app/lib/guvenlik";

type Ctx = { params: Promise<{ slug: string }> };

const yetkisiz = () => NextResponse.json({ success: false, error: "Yetkisiz." }, { status: 401 });
const bulunamadi = () => NextResponse.json({ success: false, error: "Bulunamadı." }, { status: 404 });

export async function PUT(req: NextRequest, { params }: Ctx) {
  const red = csrfKontrol(req);
  if (red) return red;
  if (!(await adminMi())) return yetkisiz();

  const { slug } = await params;
  if (!SLUG_KALIBI.test(slug)) return bulunamadi();

  let govde: unknown;
  try {
    govde = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const sonuc = kursDogrula(govde, false);
  if ("hata" in sonuc) {
    return NextResponse.json({ success: false, error: sonuc.hata }, { status: 400 });
  }

  const liste = await kurslariOku();
  const i = liste.findIndex((k) => k.slug === slug);
  if (i === -1) return bulunamadi();

  // Yalnızca doğrulanmış alanlar yazılır; slug değiştirilemez.
  liste[i] = { ...liste[i], ...sonuc.veri, slug };
  await kurslariYaz(liste);
  return NextResponse.json({ success: true, data: liste[i] });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const red = csrfKontrol(req);
  if (red) return red;
  if (!(await adminMi())) return yetkisiz();

  const { slug } = await params;
  if (!SLUG_KALIBI.test(slug)) return bulunamadi();

  const liste = await kurslariOku();
  const yeni = liste.filter((k) => k.slug !== slug);
  if (yeni.length === liste.length) return bulunamadi();
  await kurslariYaz(yeni);
  return NextResponse.json({ success: true });
}