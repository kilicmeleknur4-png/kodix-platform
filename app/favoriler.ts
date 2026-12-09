// app/favoriler.ts
import { aktifKullanici } from "./auth";

export type Favori = {
  slug: string;
  baslik: string;
  kategori: string;
  egitmen: string;
  fiyat: string;
  eklenme: number;
};

const ONEK = "kurslar:favoriler:";
export const FAVORI_OLAYI = "favoriler-guncellendi";

function anahtar() {
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `${ONEK}${email || "misafir"}`;
}

export function favorileriOku(): Favori[] {
  try {
    const raw = localStorage.getItem(anahtar());
    if (!raw) return [];

    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];

    return data
      .map((item): Favori | null => {
        // Eski sürümde sadece slug (metin) saklanıyordu
        if (typeof item === "string") {
          return { slug: item, baslik: item, kategori: "", egitmen: "", fiyat: "", eklenme: 0 };
        }

        if (!item || typeof item.slug !== "string") return null;

        return {
          slug: item.slug,
          baslik: String(item.baslik ?? item.slug),
          kategori: String(item.kategori ?? ""),
          egitmen: String(item.egitmen ?? ""),
          fiyat: String(item.fiyat ?? ""),
          eklenme: Number(item.eklenme ?? 0),
        };
      })
      .filter((item): item is Favori => item !== null);
  } catch {
    return [];
  }
}

function kaydet(liste: Favori[]): boolean {
  try {
    localStorage.setItem(anahtar(), JSON.stringify(liste));
    window.dispatchEvent(new Event(FAVORI_OLAYI));
    return true;
  } catch {
    return false;
  }
}

// Ekliyse çıkarır, ekli değilse ekler. Güncel listeyi döndürür.
export function favoriDegistir(kurs: Omit<Favori, "eklenme">): Favori[] {
  const mevcut = favorileriOku();

  const sonraki = mevcut.some((f) => f.slug === kurs.slug)
    ? mevcut.filter((f) => f.slug !== kurs.slug)
    : [...mevcut, { ...kurs, eklenme: Date.now() }];

  return kaydet(sonraki) ? sonraki : mevcut;
}

export function favoridenCikar(slug: string): Favori[] {
  const mevcut = favorileriOku();
  const sonraki = mevcut.filter((f) => f.slug !== slug);

  return kaydet(sonraki) ? sonraki : mevcut;
}