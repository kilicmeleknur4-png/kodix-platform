import { NextRequest, NextResponse } from "next/server";
import { csrfKontrol } from "@/app/lib/guvenlik";
import { cerezSil, hesapGuncelle, oturumdakiHesap } from "@/app/lib/kullaniciHesap";
import { olayKaydet } from "@/app/lib/kullaniciDepo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const red = csrfKontrol(req);
  if (red) return red;

  const hesap = await oturumdakiHesap();
  if (hesap) {
    await hesapGuncelle(hesap.id, { oturumSurumu: hesap.oturumSurumu + 1 });
    await olayKaydet("cikis", hesap.email, hesap.ad, hesap.rol).catch(() => undefined);
  }
  await cerezSil();
  return NextResponse.json({ success: true });
}
