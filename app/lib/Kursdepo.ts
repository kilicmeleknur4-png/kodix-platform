import { promises as fs } from "fs";
import path from "path";

export type KursKaydi = { slug: string; baslik: string; [key: string]: unknown };

const DOSYA = path.join(process.cwd(), "data", "kurslar.json");

export async function kurslariOku(): Promise<KursKaydi[]> {
  try {
    const veri = JSON.parse(await fs.readFile(DOSYA, "utf-8"));
    return Array.isArray(veri) ? veri : [];
  } catch {
    return [];
  }
}

export async function kurslariYaz(liste: KursKaydi[]) {
  await fs.mkdir(path.dirname(DOSYA), { recursive: true });
  await fs.writeFile(DOSYA, JSON.stringify(liste, null, 2), "utf-8");
}