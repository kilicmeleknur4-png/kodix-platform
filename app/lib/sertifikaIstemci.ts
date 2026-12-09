// app/lib/sertifikaIstemci.ts
// TARAYICI TARAFI: kurs ilerlemesini ve sertifikaları sunucudan okur / sunucuya gönderir.
// Doğruluk ve sertifika kararını SUNUCU verir (app/api/ilerleme, app/api/sertifika).

export type SunucuSertifikasi = {
  no: string;
  ad: string;
  slug: string;
  kurs: string;
  kategori: string;
  egitmen: string;
  unvan: string;
  tarih: string;
};

const JSON_BASLIK = { "Content-Type": "application/json" };

/** Oturumdaki kullanıcının bu kursta tamamladığı adımlar (giriş yoksa boş liste). */
export async function ilerlemeGetir(slug: string): Promise<number[]> {
  try {
    const r = await fetch(`/api/ilerleme?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!r.ok) return [];
    const g = await r.json();
    return Array.isArray(g?.data?.tamamlanan) ? g.data.tamamlanan : [];
  } catch {
    return [];
  }
}

type AdimSonucu =
  | { ok: true; dogru: boolean; tamamlanan: number[]; kursTamam: boolean }
  | { ok: false; hata: string };

/** Görev cevabını sunucuya gönderir; doğru olup olmadığına sunucu karar verir. */
export async function adimGonder(slug: string, adimId: number, cevap: string): Promise<AdimSonucu> {
  try {
    const r = await fetch("/api/ilerleme", {
      method: "POST",
      headers: JSON_BASLIK,
      body: JSON.stringify({ slug, adimId, cevap }),
    });
    const g = await r.json().catch(() => ({}));
    if (r.status === 401) return { ok: false, hata: "İlerlemen kaydedilsin diye önce giriş yapmalısın." };
    if (!r.ok) return { ok: false, hata: g?.error || "Cevap kontrol edilemedi." };
    return {
      ok: true,
      dogru: !!g.data?.dogru,
      tamamlanan: Array.isArray(g.data?.tamamlanan) ? g.data.tamamlanan : [],
      kursTamam: !!g.data?.kursTamam,
    };
  } catch {
    return { ok: false, hata: "Sunucuya ulaşılamadı." };
  }
}

/** Kurs bitmişse sunucudan sertifikayı ister (zaten verildiyse aynısı döner). */
export async function sertifikaAl(slug: string): Promise<SunucuSertifikasi | null> {
  try {
    const r = await fetch("/api/sertifika", {
      method: "POST",
      headers: JSON_BASLIK,
      body: JSON.stringify({ slug }),
    });
    if (!r.ok) return null;
    return (await r.json())?.data ?? null;
  } catch {
    return null;
  }
}

/** Oturumdaki kullanıcının bütün sertifikaları. */
export async function sertifikalariGetir(): Promise<SunucuSertifikasi[]> {
  try {
    const r = await fetch("/api/sertifika", { cache: "no-store" });
    if (!r.ok) return [];
    const g = await r.json();
    return Array.isArray(g?.data) ? g.data : [];
  } catch {
    return [];
  }
}
