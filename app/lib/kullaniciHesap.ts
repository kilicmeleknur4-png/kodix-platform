// app/lib/kullaniciHesap.ts
// SUNUCU TARAFI kullanıcı hesapları ve oturum yönetimi.
//
// Eskiden kullanıcılar tarayıcının localStorage alanında, şifreleri AÇIK METİN
// olarak tutuluyordu. Rol bilgisi de oradan okunuyordu. Bu üç ayrı sorundu:
//   - localStorage'ı herkes Geliştirici Araçları'ndan okuyup değiştirebilir (Hafta 12).
//   - Şifre açık metin saklanmamalı; tuzlanıp yavaş bir algoritmayla özetlenmeli (Hafta 4).
//   - Rol/yetki istemciden okunmaz, sunucu verir (Hafta 11 - "arayüz yansıtır, sunucu verir").
//
// Artık:
//   - Hesaplar sunucuda data/hesaplar.json dosyasında tutulur (.gitignore'da).
//   - Şifreler scrypt + rastgele tuz ile özetlenir.
//   - Oturum, JavaScript'in okuyamadığı HttpOnly + SameSite=Lax bir çerezdedir.
//   - Çerez HMAC ile imzalıdır; elle yazılan veya değiştirilen çerez reddedilir.
//   - Çıkışta hesabın "oturum sürümü" artırılır; eski çerezler sunucuda geçersiz olur.

import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { promisify } from "util";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export type Rol = "ogrenci" | "egitmen";

export type Hesap = {
  id: string;
  ad: string;
  email: string;
  rol: Rol;
  salt: string;
  hash: string;
  oturumSurumu: number;
  foto: string | null; // data/avatarlar/ içindeki, sunucunun ürettiği dosya adı
  olusturma: string;
};

/** İstemciye dönen tek şey budur: şifre özeti, tuz, iç kimlik ASLA dönmez (Hafta 10 - aşırı veri). */
export type HesapOzeti = { ad: string; email: string; rol: Rol; foto: string | null };

export function ozet(h: Hesap): HesapOzeti {
  return {
    ad: h.ad,
    email: h.email,
    rol: h.rol,
    foto: h.foto ? `/api/profil/foto?v=${h.foto.slice(0, 8)}` : null,
  };
}

/* ========================= Dosya deposu ========================= */

const KLASOR = path.join(process.cwd(), "data");
const DOSYA = path.join(KLASOR, "hesaplar.json");

const g = globalThis as unknown as { __hesapKuyruk?: Promise<unknown> };

/** Aynı anda gelen iki yazma birbirinin üzerine yazmasın diye işler sıraya alınır. */
function sirayla<T>(is: () => Promise<T>): Promise<T> {
  const onceki = g.__hesapKuyruk ?? Promise.resolve();
  const sonuc = onceki.then(is, is);
  g.__hesapKuyruk = sonuc.catch(() => undefined);
  return sonuc;
}

async function hesaplariOku(): Promise<Hesap[]> {
  try {
    const veri = JSON.parse((await fs.readFile(DOSYA, "utf-8")).replace(/^﻿/, ""));
    return Array.isArray(veri) ? veri : [];
  } catch (e) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    throw e; // bozuk dosyanın üzerine boş liste yazılmasın
  }
}

async function hesaplariYaz(liste: Hesap[]) {
  await fs.mkdir(KLASOR, { recursive: true });
  const gecici = `${DOSYA}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(gecici, JSON.stringify(liste, null, 2), "utf-8");
  try {
    await fs.rename(gecici, DOSYA);
  } catch {
    await fs.writeFile(DOSYA, JSON.stringify(liste, null, 2), "utf-8");
    await fs.rm(gecici, { force: true });
  }
}

export async function emailIleBul(email: string) {
  return (await hesaplariOku()).find((h) => h.email === email) ?? null;
}

async function idIleBul(id: string) {
  return (await hesaplariOku()).find((h) => h.id === id) ?? null;
}

/** Yalnızca izin verilen alanları günceller (mass assignment yok). */
export function hesapGuncelle(id: string, degisiklik: Partial<Pick<Hesap, "ad" | "foto" | "oturumSurumu">>) {
  return sirayla(async () => {
    const liste = await hesaplariOku();
    const i = liste.findIndex((h) => h.id === id);
    if (i === -1) return null;
    if (degisiklik.ad !== undefined) liste[i].ad = degisiklik.ad;
    if (degisiklik.foto !== undefined) liste[i].foto = degisiklik.foto;
    if (degisiklik.oturumSurumu !== undefined) liste[i].oturumSurumu = degisiklik.oturumSurumu;
    await hesaplariYaz(liste);
    return liste[i];
  });
}

/* ========================= Şifre özetleme ========================= */

const scrypt = promisify(scryptCb) as (s: string, salt: Buffer, len: number) => Promise<Buffer>;

async function sifreOzetle(sifre: string, salt: Buffer) {
  return (await scrypt(sifre, salt, 64)).toString("hex");
}

function esitMi(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

// Kayıtlı olmayan e-postada da aynı süre harcansın diye kullanılan sahte tuz/özet.
// Böylece yanıt süresine bakarak hangi e-postanın kayıtlı olduğu anlaşılamaz.
const SAHTE_SALT = randomBytes(16);

/* ========================= Doğrulama kuralları ========================= */

export const EMAIL_KALIBI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function adDogrula(ad: unknown): string | { hata: string } {
  if (typeof ad !== "string") return { hata: "Ad soyad gerekli." };
  const temiz = ad.trim().replace(/\s+/g, " ");
  if (temiz.length < 2) return { hata: "Ad soyad en az 2 karakter olmalıdır." };
  if (temiz.length > 80) return { hata: "Ad soyad en fazla 80 karakter olabilir." };
  if (/[<>]/.test(temiz)) return { hata: "Ad soyad < veya > içeremez." };
  return temiz;
}

export function sifreSorunu(s: string): string | null {
  if (s.length < 8) return "Şifre en az 8 karakter olmalıdır.";
  if (s.length > 128) return "Şifre en fazla 128 karakter olabilir.";
  if (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(s) || !/\d/.test(s)) return "Şifre en az bir harf ve bir rakam içermelidir.";
  return null;
}

/* ========================= Kayıt ve giriş ========================= */

export function hesapOlustur(ad: string, email: string, sifre: string) {
  return sirayla(async () => {
    const liste = await hesaplariOku();
    if (liste.some((h) => h.email === email)) return null;

    const salt = randomBytes(16);
    const hesap: Hesap = {
      id: randomBytes(12).toString("hex"),
      ad,
      email,
      // GÜVENLİK: Rol istemciden ALINMAZ. Kendi kendine kayıt olan herkes öğrencidir.
      // (İstemci "rol": "admin" gönderse bile dikkate alınmaz.)
      rol: "ogrenci",
      salt: salt.toString("hex"),
      hash: await sifreOzetle(sifre, salt),
      oturumSurumu: 1,
      foto: null,
      olusturma: new Date().toISOString(),
    };
    liste.push(hesap);
    await hesaplariYaz(liste);
    return hesap;
  });
}

/** E-posta ve şifre doğruysa hesabı, değilse null döner. */
export async function kimlikDogrula(email: string, sifre: string): Promise<Hesap | null> {
  const hesap = await emailIleBul(email);
  if (!hesap) {
    await sifreOzetle(sifre, SAHTE_SALT); // zamanlama farkını gizle
    return null;
  }
  const hesaplanan = await sifreOzetle(sifre, Buffer.from(hesap.salt, "hex"));
  return esitMi(hesaplanan, hesap.hash) ? hesap : null;
}

/* ========================= Oturum çerezi ========================= */

export const OTURUM_CEREZI = "kodix_oturum";
const SURE_SN = 60 * 60 * 24 * 7; // 7 gün

const ANAHTAR =
  process.env.KULLANICI_SECRET ?? process.env.ADMIN_SECRET ?? randomBytes(32).toString("hex");

function imzala(metin: string) {
  return createHmac("sha256", ANAHTAR).update(`kullanici:${metin}`).digest("hex");
}

/** Çerez değeri: "id.sürüm.bitiş.imza" — imza olmadan değiştirilemez. */
function tokenUret(h: Hesap) {
  const govde = `${h.id}.${h.oturumSurumu}.${Date.now() + SURE_SN * 1000}`;
  return `${govde}.${imzala(govde)}`;
}

export async function oturumAc(h: Hesap) {
  const c = await cookies();
  c.set({
    name: OTURUM_CEREZI,
    value: tokenUret(h),
    httpOnly: true, // JavaScript (document.cookie) okuyamaz
    sameSite: "lax", // başka siteden gelen POST'larda gönderilmez (CSRF)
    secure: process.env.NODE_ENV === "production", // yayında yalnızca HTTPS
    path: "/",
    maxAge: SURE_SN,
  });
}

export async function cerezSil() {
  const c = await cookies();
  c.set({ name: OTURUM_CEREZI, value: "", path: "/", maxAge: 0 });
}

/** Geçerli oturumun hesabını döner; oturum yoksa veya geçersizse null. */
export async function oturumdakiHesap(): Promise<Hesap | null> {
  const deger = (await cookies()).get(OTURUM_CEREZI)?.value;
  if (!deger) return null;

  const parca = deger.split(".");
  if (parca.length !== 4) return null;
  const [id, surum, bitis, imza] = parca;
  if (!esitMi(imza, imzala(`${id}.${surum}.${bitis}`))) return null; // elle yazılmış çerez
  if (Number(bitis) < Date.now()) return null; // süresi dolmuş

  const hesap = await idIleBul(id);
  if (!hesap || String(hesap.oturumSurumu) !== surum) return null; // hesap silinmiş / çıkış yapılmış
  return hesap;
}

/**
 * Korumalı uç noktaların başında kullanılır:
 *   const sonuc = await girisGerekli(); if (sonuc instanceof NextResponse) return sonuc;
 * Oturum yoksa 401 döner (Hafta 11 - yanıt kodu seçimi).
 */
export async function girisGerekli(): Promise<Hesap | NextResponse> {
  const hesap = await oturumdakiHesap();
  if (hesap) return hesap;
  return NextResponse.json({ success: false, error: "Giriş yapmanız gerekiyor." }, { status: 401 });
}
