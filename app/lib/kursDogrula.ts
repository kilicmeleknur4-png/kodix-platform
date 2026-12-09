// DOSYA YOLU: app/lib/kursDogrula.ts
// app/lib/kursDogrula.ts
// Admin panelinden gelen kurs verisini SUNUCUDA doğrular (Hafta 6: Form Güvenliği).
// Tarayıcıdaki kontroller (required, maxlength) DevTools ile kolayca kaldırılabilir;
// asıl güvenlik sınırı burasıdır.
//  - Yalnızca izin verilen alanlar alınır (izin listesi / allowlist).
//    Böylece istekle gönderilen beklenmedik alanlar dosyaya yazılamaz
//    (mass assignment / toplu atama koruması).
//  - Her alanın tipi ve uzunluğu kontrol edilir.
//  - Görsel adresi yalnızca https:// veya site içi yol (/...) olabilir;
//    "javascript:" gibi tehlikeli şemalar reddedilir.

// Sitede kullanılan tüm kategoriler (izin listesi).
export const KATEGORILER = [
  "Web Geliştirme", "Programlama", "Yapay Zeka", "Mobil Geliştirme", "Veri Bilimi",
  "Tasarım", "DevOps", "Veritabanı", "Siber Güvenlik", "Oyun", "Kariyer", "Yazılım", "Genel",
];
export const SEVIYELER = ["Başlangıç", "Orta", "İleri"];

/** Slug yalnızca küçük harf, rakam ve tire içerebilir. */
export const SLUG_KALIBI = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type KursVerisi = {
  slug: string;
  baslik: string;
  kategori: string;
  egitmen: string;
  unvan: string;
  fiyat: string;
  seviye: number;
  seviyeAd: string;
  ogrenci: string;
  notlar: string;
  gorsel: string;
};

type Sonuc = { tamam: true; veri: KursVerisi } | { tamam: false; hata: string };

function metin(deger: unknown, ad: string, enFazla: number, zorunlu = false): string {
  if (deger === undefined || deger === null) deger = "";
  if (typeof deger !== "string" && typeof deger !== "number") {
    throw new Error(`"${ad}" alanı metin olmalı.`);
  }
  const s = String(deger).trim();
  if (zorunlu && !s) throw new Error(`"${ad}" alanı boş olamaz.`);
  if (s.length > enFazla) throw new Error(`"${ad}" en fazla ${enFazla} karakter olabilir.`);
  return s;
}

export function kursDogrula(govde: unknown, slugZorunlu: boolean): Sonuc {
  if (!govde || typeof govde !== "object" || Array.isArray(govde)) {
    return { tamam: false, hata: "Geçersiz istek gövdesi." };
  }
  const g = govde as Record<string, unknown>;

  try {
    const slug = metin(g.slug, "Slug", 80, slugZorunlu).toLowerCase();
    if (slugZorunlu && !SLUG_KALIBI.test(slug)) {
      throw new Error("Slug yalnızca küçük harf, rakam ve tire içerebilir.");
    }

    const kategori = metin(g.kategori, "Kategori", 40, true);
    if (!KATEGORILER.includes(kategori)) throw new Error("Geçersiz kategori.");

    const seviye = Number(g.seviye);
    if (!Number.isInteger(seviye) || seviye < 1 || seviye > SEVIYELER.length) {
      throw new Error("Seviye 1, 2 veya 3 olmalı.");
    }

    const fiyat = metin(g.fiyat, "Fiyat", 20);
    if (fiyat && !/^₺?\s?\d[\d.,]{0,9}$/.test(fiyat)) {
      throw new Error("Fiyat ₺499 biçiminde olmalı.");
    }

    const ogrenci = metin(g.ogrenci, "Öğrenci sayısı", 12);
    if (ogrenci && !/^[\d.,]+$/.test(ogrenci)) throw new Error("Öğrenci sayısı yalnızca rakam içermeli.");

    const gorsel = metin(g.gorsel, "Görsel adresi", 500);
    if (gorsel && !/^https:\/\//i.test(gorsel) && !/^\/(?!\/)/.test(gorsel)) {
      throw new Error("Görsel adresi https:// ile veya / ile başlamalı.");
    }

    return {
      tamam: true,
      veri: {
        slug,
        baslik: metin(g.baslik, "Başlık", 120, true),
        kategori,
        egitmen: metin(g.egitmen, "Eğitmen", 80),
        unvan: metin(g.unvan, "Unvan", 80),
        fiyat,
        seviye,
        seviyeAd: SEVIYELER[seviye - 1],
        ogrenci,
        notlar: metin(g.notlar, "Notlar", 2000),
        gorsel,
      },
    };
  } catch (e) {
    return { tamam: false, hata: e instanceof Error ? e.message : "Geçersiz veri." };
  }
}