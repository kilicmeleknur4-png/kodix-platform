// DOSYA YOLU: app/lib/adminOturum.ts
// app/lib/adminOturum.ts
// Bütün admin API'leri oturumu BU dosyadan kontrol eder.
// app/lib/adminAuth.ts de bu dosyaya yönlendirir; tek doğruluk kaynağı burası.

import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { promisify } from "util";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const OTURUM_CEREZI = "admin_oturum";
const SURE_SN = 60 * 60 * 24; // 1 gün

// Projede farklı dosyalar farklı env adları kullanıyordu; hepsi desteklenir.
// .env.local içine şunları koy:
//   ADMIN_PASSWORD=guclu-bir-sifre
//   ADMIN_SECRET=uzun-rastgele-bir-metin-en-az-32-karakter
//
// GÜVENLİK: Eskiden şifre tanımlı değilse varsayılan "12345" kullanılıyordu.
// Varsayılan şifreler saldırganların ilk denediği şeydir (OWASP A07).
// Artık şifre tanımlı değilse admin paneline hiç giriş yapılamaz.
export function adminSifresi(): string | null {
  const s = (process.env.ADMIN_PASSWORD ?? process.env.ADMIN_SIFRE ?? "").trim();
  return s ? s : null;
}

// İmza anahtarı tanımlı değilse her sunucu açılışında rastgele üretilir.
// (Tahmin edilebilir sabit bir anahtar kullanılmaz; sunucu yeniden başlarsa
// açık oturumlar kapanır.)
const ANAHTAR =
  process.env.ADMIN_SECRET ??
  process.env.ADMIN_OTURUM_ANAHTARI ??
  randomBytes(32).toString("hex");

function imzala(metin: string) {
  return createHmac("sha256", ANAHTAR).update(metin).digest("hex");
}

function esitMi(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** "bitisZamani.imza" biçiminde, taklit edilemeyen bir oturum değeri üretir. */
function tokenUret() {
  const bitis = String(Date.now() + SURE_SN * 1000);
  return `${bitis}.${imzala(bitis)}`;
}

function tokenGecerliMi(token: string | undefined) {
  if (!token) return false;
  const [bitis, imza] = token.split(".");
  if (!bitis || !imza) return false;
  if (!esitMi(imza, imzala(bitis))) return false; // elle yazılmış çerez
  return Number(bitis) > Date.now(); // süresi dolmuş
}

/** Oturum açık mı? Bütün admin route'larında bunu kullan. */
export async function oturumGecerliMi() {
  const cerezler = await cookies();
  return tokenGecerliMi(cerezler.get(OTURUM_CEREZI)?.value);
}

/** Oturum yoksa 401 cevabı döndürür, varsa null. Kullanım:
 *    const red = await yetkiKontrol(); if (red) return red;
 */
export async function yetkiKontrol() {
  if (await oturumGecerliMi()) return null;
  return NextResponse.json(
    { error: "Oturum süresi doldu veya geçersiz. Lütfen tekrar giriş yap." },
    { status: 401 }
  );
}

export async function oturumAc() {
  const cerezler = await cookies();
  cerezler.set({
    name: OTURUM_CEREZI,
    value: tokenUret(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SURE_SN,
  });
}

export async function oturumKapat() {
  const cerezler = await cookies();
  cerezler.set({ name: OTURUM_CEREZI, value: "", path: "/", maxAge: 0 });
}

/** Şifreyi sabit sürede karşılaştırır (zamanlama saldırısına karşı). */
export function sifreDogruMu(girilen: unknown, dogru: string) {
  if (typeof girilen !== "string") return false;
  const a = createHmac("sha256", "karsilastirma").update(girilen).digest();
  const b = createHmac("sha256", "karsilastirma").update(dogru).digest();
  return timingSafeEqual(a, b);
}

/** Eski route'larla uyum için. adminMi() ve adminMi(req) ikisi de çalışır. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function adminMi(_req?: Request) {
  return oturumGecerliMi();
}

/* ===================== Şifre saklama ===================== */
// Panelden değiştirilen şifre burada (hash'lenmiş) tutulur.
// Bu dosya yoksa .env'deki şifre geçerlidir.
// Not: data/ klasörünü .gitignore'a ekle.

const scrypt = promisify(scryptCb) as (s: string, salt: Buffer, len: number) => Promise<Buffer>;
const SIFRE_DOSYASI = path.join(process.cwd(), "data", "admin-sifre.json");

type SifreKaydi = { salt: string; hash: string; guncellendi: string };

async function sifreKaydiOku(): Promise<SifreKaydi | null> {
  try {
    const veri = JSON.parse(await readFile(SIFRE_DOSYASI, "utf8"));
    return veri?.salt && veri?.hash ? veri : null;
  } catch {
    return null;
  }
}

/** Girilen şifre geçerli admin şifresi mi? (Önce panelden değiştirilen, yoksa .env) */
export async function adminSifresiDogruMu(girilen: unknown): Promise<boolean> {
  if (typeof girilen !== "string" || !girilen) return false;

  const kayit = await sifreKaydiOku();
  if (kayit) {
    const hesap = await scrypt(girilen, Buffer.from(kayit.salt, "hex"), 64);
    return esitMi(hesap.toString("hex"), kayit.hash);
  }
  const envSifre = adminSifresi();
  if (!envSifre) return false; // şifre ayarlanmamış → kimse giremez
  return sifreDogruMu(girilen, envSifre);
}

/** Admin şifresi ayarlanmış mı? (.env veya panelden kaydedilen) */
export async function adminSifresiAyarliMi(): Promise<boolean> {
  return Boolean(adminSifresi()) || Boolean(await sifreKaydiOku());
}

export async function adminSifresiniKaydet(yeni: string) {
  const salt = randomBytes(16);
  const hash = (await scrypt(yeni, salt, 64)).toString("hex");
  const kayit: SifreKaydi = { salt: salt.toString("hex"), hash, guncellendi: new Date().toISOString() };
  await mkdir(path.dirname(SIFRE_DOSYASI), { recursive: true });
  await writeFile(SIFRE_DOSYASI, JSON.stringify(kayit, null, 2), "utf8");
}