// DOSYA YOLU: app/lib/Kursdepo.ts
// app/lib/Kursdepo.ts
// Admin panelinden eklenen/düzenlenen kurslar data/kurslar.json dosyasında tutulur.
// Not: Bu dosya başka bir dosyaya bağlı değildir (eski sürüm app/kurslar/veri.ts
// dosyasını içe aktarıyordu; o dosya projede olmadığında hata veriyordu).
import { promises as fs } from "fs";
import path from "path";

export type KursKaydi = { slug: string; baslik: string; [key: string]: unknown };

const DOSYA = path.join(process.cwd(), "data", "kurslar.json");

export async function kurslariOku(): Promise<KursKaydi[]> {
  try {
    const veri = JSON.parse(await fs.readFile(DOSYA, "utf-8"));
    return Array.isArray(veri) ? veri : [];
  } catch {
    return []; // dosya henüz yoksa boş liste
  }
}

export async function kurslariYaz(liste: KursKaydi[]) {
  await fs.mkdir(path.dirname(DOSYA), { recursive: true });
  await fs.writeFile(DOSYA, JSON.stringify(liste, null, 2), "utf-8");
}