import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { promisify } from "util";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const OTURUM_CEREZI = "admin_oturum";
const SURE_SN = 60 * 60 * 24;

export function adminSifresi(): string | null {
  const s = (process.env.ADMIN_PASSWORD ?? process.env.ADMIN_SIFRE ?? "").trim();
  return s ? s : null;
}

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

function tokenUret() {
  const bitis = String(Date.now() + SURE_SN * 1000);
  return `${bitis}.${imzala(bitis)}`;
}

function tokenGecerliMi(token: string | undefined) {
  if (!token) return false;
  const [bitis, imza] = token.split(".");
  if (!bitis || !imza) return false;
  if (!esitMi(imza, imzala(bitis))) return false;
  return Number(bitis) > Date.now();
}

export async function oturumGecerliMi() {
  const cerezler = await cookies();
  return tokenGecerliMi(cerezler.get(OTURUM_CEREZI)?.value);
}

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

export function sifreDogruMu(girilen: unknown, dogru: string) {
  if (typeof girilen !== "string") return false;
  const a = createHmac("sha256", "karsilastirma").update(girilen).digest();
  const b = createHmac("sha256", "karsilastirma").update(dogru).digest();
  return timingSafeEqual(a, b);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function adminMi(_req?: Request) {
  return oturumGecerliMi();
}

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

export async function adminSifresiDogruMu(girilen: unknown): Promise<boolean> {
  if (typeof girilen !== "string" || !girilen) return false;

  const kayit = await sifreKaydiOku();
  if (kayit) {
    const hesap = await scrypt(girilen, Buffer.from(kayit.salt, "hex"), 64);
    return esitMi(hesap.toString("hex"), kayit.hash);
  }
  const envSifre = adminSifresi();
  if (!envSifre) return false;
  return sifreDogruMu(girilen, envSifre);
}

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