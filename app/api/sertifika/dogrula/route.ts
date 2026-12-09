import { NextRequest, NextResponse } from "next/server";
import { hizSiniri } from "@/app/lib/guvenlik";
import { SERTIFIKA_NO_KALIBI, sertifikaBul } from "@/app/lib/ilerlemeDepo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const red = hizSiniri(req, "sertifika-dogrula", 20, 60 * 1000);
  if (red) return red;

  const no = (req.nextUrl.searchParams.get("no") ?? "").trim().toUpperCase();
  const sertifika = SERTIFIKA_NO_KALIBI.test(no) ? await sertifikaBul(no) : null;
  if (!sertifika) return NextResponse.json({ success: true, data: { gecerli: false } }, { status: 404 });

  return NextResponse.json({
    success: true,
    data: { gecerli: true, no: sertifika.no, ad: sertifika.ad, kurs: sertifika.kurs, tarih: sertifika.tarih },
  });
}
