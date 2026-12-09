// app/lib/ilerlemeDepo.ts
// SUNUCU TARAFI kurs ilerlemesi ve sertifika kayıtları.
//
// Eskiden hangi adımların tamamlandığı ve sertifika numarası tarayıcının
// localStorage alanında tutuluyordu. F12 → Application → Local Storage'dan
// bir satır eklemek, kursu hiç bitirmeden sertifika "kazanmaya" yetiyordu
// (Bozuk Erişim Denetimi — OWASP A01, Hafta 11).
//
// Artık:
//   - Tamamlanan adımlar sunucuda, hesabın kimliğine bağlı olarak tutulur.
//   - Bir adım ancak sunucu görev cevabını doğrularsa tamamlanmış sayılır.
//   - Sertifika ancak sunucudaki kayıtta kursun BÜTÜN adımları tamamsa verilir.
//   - Sertifika numarası tahmin edilemez (kriptografik rastgele) ve
//     /api/sertifika/dogrula ile herkes tarafından doğrulanabilir.

import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";

type IlerlemeVerisi = Record<string, Record<string, number[]>>; // hesapId → slug → adım id'leri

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

/** İstemciye dönen sertifika: hesap kimliği (iç bilgi) DÖNMEZ. */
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

/** Aynı anda gelen iki yazma birbirinin üzerine yazmasın diye işler sıraya alınır. */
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
    throw e; // bozuk dosyanın üzerine boş veri yazılmasın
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

/* ------------------------- İlerleme ------------------------- */

export async function ilerlemeOku(hesapId: string, slug: string): Promise<number[]> {
  const veri = await jsonOku<IlerlemeVerisi>(ILERLEME_DOSYA, {});
  const liste = veri[hesapId]?.[slug];
  return Array.isArray(liste) ? liste : [];
}

/** Adımı tamamlandı olarak kaydeder ve güncel listeyi döner. */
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

/* ------------------------- Sertifika ------------------------- */

// Karışmaya açık harfler (0/O, 1/I) çıkarıldı.
const ALFABE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Tahmin edilemez sertifika numarası: KDX-2026-7QH4M2XK */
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

/** Sertifikayı verir. Aynı kurs için ikinci kez çağrılırsa mevcut sertifikayı döner. */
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
