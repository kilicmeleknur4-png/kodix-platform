import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";

type IlerlemeVerisi = Record<string, Record<string, number[]>>;

export type SertifikaKaydi = {
  no: string;
  hesapId: string;
  ad: string;
  slug: string;
  kurs: string;
  kategori: string;
  egitmen: string;
  unvan: string;
  tarih: string;
};

export type SertifikaOzeti = Omit<SertifikaKaydi, "hesapId">;

export function sertifikaOzeti(s: SertifikaKaydi): SertifikaOzeti {
  return {
    no: s.no,
    ad: s.ad,
    slug: s.slug,
    kurs: s.kurs,
    kategori: s.kategori,
    egitmen: s.egitmen,
    unvan: s.unvan,
    tarih: s.tarih,
  };
}

const KLASOR = path.join(process.cwd(), "data");
const ILERLEME_DOSYA = path.join(KLASOR, "ilerleme.json");
const SERTIFIKA_DOSYA = path.join(KLASOR, "sertifikalar.json");

const g = globalThis as unknown as { __ilerlemeKuyruk?: Promise<unknown> };

function sirayla<T>(is: () => Promise<T>): Promise<T> {
  const onceki = g.__ilerlemeKuyruk ?? Promise.resolve();
  const sonuc = onceki.then(is, is);
  g.__ilerlemeKuyruk = sonuc.catch(() => undefined);
  return sonuc;
}

async function jsonOku<T>(dosya: string, varsayilan: T): Promise<T> {
  try {
    return JSON.parse((await fs.readFile(dosya, "utf-8")).replace(/^﻿/, "")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return varsayilan;
    throw e;
  }
}

async function jsonYaz(dosya: string, veri: unknown) {
  await fs.mkdir(KLASOR, { recursive: true });
  const icerik = JSON.stringify(veri, null, 2);
  const gecici = `${dosya}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(gecici, icerik, "utf-8");
  try {
    await fs.rename(gecici, dosya);
  } catch {
    await fs.writeFile(dosya, icerik, "utf-8");
    await fs.rm(gecici, { force: true });
  }
}

export async function ilerlemeOku(hesapId: string, slug: string): Promise<number[]> {
  const veri = await jsonOku<IlerlemeVerisi>(ILERLEME_DOSYA, {});
  const liste = veri[hesapId]?.[slug];
  return Array.isArray(liste) ? liste : [];
}

export function adimTamamla(hesapId: string, slug: string, adimId: number): Promise<number[]> {
  return sirayla(async () => {
    const veri = await jsonOku<IlerlemeVerisi>(ILERLEME_DOSYA, {});
    const hesap = (veri[hesapId] ??= {});
    const liste = (hesap[slug] ??= []);
    if (!liste.includes(adimId)) liste.push(adimId);
    await jsonYaz(ILERLEME_DOSYA, veri);
    return liste;
  });
}

const ALFABE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function sertifikaNoUret(): string {
  const baytlar = randomBytes(8);
  let kod = "";
  for (const b of baytlar) kod += ALFABE[b % ALFABE.length];
  return `KDX-${new Date().getFullYear()}-${kod}`;
}

export const SERTIFIKA_NO_KALIBI = /^KDX-\d{4}-[A-Z2-9]{8}$/;

export async function sertifikalariOku(hesapId: string): Promise<SertifikaKaydi[]> {
  const liste = await jsonOku<SertifikaKaydi[]>(SERTIFIKA_DOSYA, []);
  return liste.filter((s) => s.hesapId === hesapId);
}

export async function sertifikaBul(no: string): Promise<SertifikaKaydi | null> {
  const liste = await jsonOku<SertifikaKaydi[]>(SERTIFIKA_DOSYA, []);
  return liste.find((s) => s.no === no) ?? null;
}

export function sertifikaVer(
  bilgi: Omit<SertifikaKaydi, "no" | "tarih">
): Promise<SertifikaKaydi> {
  return sirayla(async () => {
    const liste = await jsonOku<SertifikaKaydi[]>(SERTIFIKA_DOSYA, []);
    const mevcut = liste.find((s) => s.hesapId === bilgi.hesapId && s.slug === bilgi.slug);
    if (mevcut) return mevcut;

    let no = sertifikaNoUret();
    while (liste.some((s) => s.no === no)) no = sertifikaNoUret();

    const yeni: SertifikaKaydi = { ...bilgi, no, tarih: new Date().toISOString() };
    liste.push(yeni);
    await jsonYaz(SERTIFIKA_DOSYA, liste);
    return yeni;
  });
}
