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
  foto: string | null;
  olusturma: string;
};

export type HesapOzeti = { ad: string; email: string; rol: Rol; foto: string | null };

export function ozet(h: Hesap): HesapOzeti {
  return {
    ad: h.ad,
    email: h.email,
    rol: h.rol,
    foto: h.foto ? `/api/profil/foto?v=${h.foto.slice(0, 8)}` : null,
  };
}

const KLASOR = path.join(process.cwd(), "data");
const DOSYA = path.join(KLASOR, "hesaplar.json");

const g = globalThis as unknown as { __hesapKuyruk?: Promise<unknown> };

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
    throw e;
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

const scrypt = promisify(scryptCb) as (s: string, salt: Buffer, len: number) => Promise<Buffer>;

async function sifreOzetle(sifre: string, salt: Buffer) {
  return (await scrypt(sifre, salt, 64)).toString("hex");
}

function esitMi(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

const SAHTE_SALT = randomBytes(16);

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

export function hesapOlustur(ad: string, email: string, sifre: string) {
  return sirayla(async () => {
    const liste = await hesaplariOku();
    if (liste.some((h) => h.email === email)) return null;

    const salt = randomBytes(16);
    const hesap: Hesap = {
      id: randomBytes(12).toString("hex"),
      ad,
      email,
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

export async function kimlikDogrula(email: string, sifre: string): Promise<Hesap | null> {
  const hesap = await emailIleBul(email);
  if (!hesap) {
    await sifreOzetle(sifre, SAHTE_SALT);
    return null;
  }
  const hesaplanan = await sifreOzetle(sifre, Buffer.from(hesap.salt, "hex"));
  return esitMi(hesaplanan, hesap.hash) ? hesap : null;
}

export const OTURUM_CEREZI = "kodix_oturum";
const SURE_SN = 60 * 60 * 24 * 7;

const ANAHTAR =
  process.env.KULLANICI_SECRET ?? process.env.ADMIN_SECRET ?? randomBytes(32).toString("hex");

function imzala(metin: string) {
  return createHmac("sha256", ANAHTAR).update(`kullanici:${metin}`).digest("hex");
}

function tokenUret(h: Hesap) {
  const govde = `${h.id}.${h.oturumSurumu}.${Date.now() + SURE_SN * 1000}`;
  return `${govde}.${imzala(govde)}`;
}

export async function oturumAc(h: Hesap) {
  const c = await cookies();
  c.set({
    name: OTURUM_CEREZI,
    value: tokenUret(h),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SURE_SN,
  });
}

export async function cerezSil() {
  const c = await cookies();
  c.set({ name: OTURUM_CEREZI, value: "", path: "/", maxAge: 0 });
}

export async function oturumdakiHesap(): Promise<Hesap | null> {
  const deger = (await cookies()).get(OTURUM_CEREZI)?.value;
  if (!deger) return null;

  const parca = deger.split(".");
  if (parca.length !== 4) return null;
  const [id, surum, bitis, imza] = parca;
  if (!esitMi(imza, imzala(`${id}.${surum}.${bitis}`))) return null;
  if (Number(bitis) < Date.now()) return null;

  const hesap = await idIleBul(id);
  if (!hesap || String(hesap.oturumSurumu) !== surum) return null;
  return hesap;
}

export async function girisGerekli(): Promise<Hesap | NextResponse> {
  const hesap = await oturumdakiHesap();
  if (hesap) return hesap;
  return NextResponse.json({ success: false, error: "Giriş yapmanız gerekiyor." }, { status: 401 });
}
