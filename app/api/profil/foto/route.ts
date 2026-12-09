// app/api/profil/foto/route.ts
// Profil fotoğrafı yükleme, gösterme ve silme.
//
// Hafta 9 "Güvenli Dosya Yükleme" kapılarının hepsi SUNUCUDA uygulanır:
//   1) Kimlik doğrulama + CSRF + hız sınırı  → yalnızca giriş yapmış kullanıcı, kendi sitemizden
//   2) Boyut denetimi                        → en fazla 2 MB
//   3) Bildirilen tür (MIME) beyaz listesi    → yalnızca image/png ve image/jpeg (SVG YOK)
//   4) Gerçek içerik (sihirli baytlar)        → dosyanın ilk baytları PNG/JPEG imzası taşımalı
//   5) Adı sunucu üretir                      → rastgele 32 hex karakter + içerikten belirlenen uzantı
//   6) Güvenli depolama ve sunum              → web kökü (public/) DIŞINDA, data/avatarlar/ içinde;
//                                               beyaz listeden Content-Type + X-Content-Type-Options: nosniff
// Ayrıca eski fotoğraf silinir (disk tüketimi) ve fotoğraf yalnızca sahibine gösterilir.
import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { csrfKontrol, hizSiniri } from "@/app/lib/guvenlik";
import { girisGerekli, hesapGuncelle, ozet } from "@/app/lib/kullaniciHesap";

export const dynamic = "force-dynamic";

const KLASOR = path.join(process.cwd(), "data", "avatarlar");
const MAKS_BOYUT = 2 * 1024 * 1024; // 2 MB
const IZINLI_TURLER = ["image/png", "image/jpeg"];
const AD_KALIBI = /^[a-f0-9]{32}\.(png|jpg)$/; // yalnızca sunucunun ürettiği biçim

function hata(mesaj: string, durum: number) {
  return NextResponse.json({ success: false, error: mesaj }, { status: durum });
}

/** Dosyanın gerçek biçimini ilk baytlarına bakarak bulur. Kullanıcının söylediği uzantıya güvenilmez. */
function gercekBicim(veri: Buffer): "png" | "jpg" | null {
  if (veri.length >= 8 && veri.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (veri.length >= 3 && veri.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  return null;
}

async function eskiyiSil(ad: string | null) {
  if (ad && AD_KALIBI.test(ad)) await fs.rm(path.join(KLASOR, ad), { force: true });
}

/* ------------------------- YÜKLEME (POST) ------------------------- */
export async function POST(req: NextRequest) {
  // Kapı 1: köken denetimi, hız sınırı ve kimlik doğrulama
  const red = csrfKontrol(req) ?? hizSiniri(req, "foto-yukle", 10, 60 * 1000);
  if (red) return red;
  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  // Kapı 2a: gövde okunmadan önce bildirilen uzunluğa bak (çok büyük istekleri erkenden reddet)
  const uzunluk = Number(req.headers.get("content-length") ?? 0);
  if (uzunluk > MAKS_BOYUT + 64 * 1024) return hata("Fotoğraf en fazla 2 MB olabilir.", 413);

  let dosya: FormDataEntryValue | null;
  try {
    dosya = (await req.formData()).get("foto");
  } catch {
    return hata("Geçersiz istek.", 400);
  }
  if (!dosya || typeof dosya === "string") return hata("Fotoğraf seçilmedi.", 400);

  // Kapı 2b: gerçek boyut
  if (dosya.size === 0) return hata("Dosya boş.", 400);
  if (dosya.size > MAKS_BOYUT) return hata("Fotoğraf en fazla 2 MB olabilir.", 413);

  // Kapı 3: bildirilen tür beyaz listede mi?
  if (!IZINLI_TURLER.includes((dosya.type || "").toLowerCase())) {
    return hata("Yalnızca PNG veya JPEG fotoğraf yüklenebilir.", 415);
  }

  // Kapı 4: gerçek içerik — uzantısı .png yapılmış bir metin/HTML dosyası burada yakalanır
  const veri = Buffer.from(await dosya.arrayBuffer());
  const bicim = gercekBicim(veri);
  if (!bicim) return hata("Dosya içeriği geçerli bir PNG veya JPEG değil.", 415);

  // Kapı 5: adı sunucu üretir (kullanıcının dosya adı hiç kullanılmaz → ../ ve üzerine yazma imkânsız)
  const yeniAd = `${randomBytes(16).toString("hex")}.${bicim}`;

  // Kapı 6: web kökü dışında sakla
  try {
    await fs.mkdir(KLASOR, { recursive: true });
    await fs.writeFile(path.join(KLASOR, yeniAd), veri);
    const guncel = await hesapGuncelle(hesap.id, { foto: yeniAd });
    if (!guncel) {
      await fs.rm(path.join(KLASOR, yeniAd), { force: true });
      return hata("Hesap bulunamadı.", 404);
    }
    await eskiyiSil(hesap.foto);
    return NextResponse.json({ success: true, data: ozet(guncel) });
  } catch (e) {
    console.error("[profil/foto] Kaydedilemedi:", e);
    return hata("Fotoğraf kaydedilemedi.", 500);
  }
}

/* ------------------------- GÖSTERME (GET) ------------------------- */
// Dosya adı istekten ALINMAZ; oturumdaki kullanıcının kendi fotoğrafı gösterilir.
// Böylece başkasının fotoğrafını adını tahmin ederek açmak mümkün değildir (IDOR yok).
export async function GET() {
  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;
  if (!hesap.foto || !AD_KALIBI.test(hesap.foto)) return hata("Fotoğraf yok.", 404);

  let veri: Buffer;
  try {
    veri = await fs.readFile(path.join(KLASOR, hesap.foto));
  } catch {
    return hata("Fotoğraf yok.", 404);
  }

  return new NextResponse(new Uint8Array(veri), {
    headers: {
      // İçerik türü uzantıdan tahmin edilmez, beyaz listeden verilir
      "Content-Type": hesap.foto.endsWith(".png") ? "image/png" : "image/jpeg",
      // Tarayıcı içeriği "koklayıp" HTML gibi yorumlamasın
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
      // Kişisel veri: paylaşılan önbelleklerde saklanmasın
      "Cache-Control": "private, max-age=86400",
    },
  });
}

/* ------------------------- SİLME (DELETE) ------------------------- */
export async function DELETE(req: NextRequest) {
  const red = csrfKontrol(req);
  if (red) return red;
  const hesap = await girisGerekli();
  if (hesap instanceof NextResponse) return hesap;

  const guncel = await hesapGuncelle(hesap.id, { foto: null });
  await eskiyiSil(hesap.foto);
  return NextResponse.json({ success: true, data: guncel ? ozet(guncel) : null });
}
