import { aktifKullanici, avatarOnbellegeYaz } from "@/app/auth";

export const IZINLI_FOTO_TURLERI = "image/png, image/jpeg";
export const MAKS_SECILEN_BOYUT = 10 * 1024 * 1024;

export function fotoOnKontrol(dosya: File): string {
  if (!["image/png", "image/jpeg"].includes(dosya.type)) return "Lütfen PNG veya JPEG bir fotoğraf seç.";
  if (dosya.size > MAKS_SECILEN_BOYUT) return "Fotoğraf en fazla 10 MB olabilir.";
  return "";
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [bas, veri] = dataUrl.split(",");
  const tur = /data:([^;]+)/.exec(bas)?.[1] ?? "image/jpeg";
  const ikili = atob(veri ?? "");
  const baytlar = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) baytlar[i] = ikili.charCodeAt(i);
  return new Blob([baytlar], { type: tur });
}

type Sonuc = { ok: true; url: string } | { ok: false; hata: string };

export async function fotoYukle(dataUrl: string): Promise<Sonuc> {
  const form = new FormData();
  form.append("foto", dataUrlToBlob(dataUrl), "foto.jpg");

  try {
    const r = await fetch("/api/profil/foto", { method: "POST", body: form, credentials: "same-origin" });
    const govde = await r.json().catch(() => ({}));
    if (r.status === 401) return { ok: false, hata: "Fotoğraf yüklemek için giriş yapmalısın." };
    if (!r.ok) return { ok: false, hata: govde?.error || "Fotoğraf yüklenemedi." };

    const url: string = govde?.data?.foto ?? "";
    const email = aktifKullanici()?.email;
    if (email) avatarOnbellegeYaz(email, url);
    return { ok: true, url };
  } catch {
    return { ok: false, hata: "Sunucuya ulaşılamadı." };
  }
}

export async function fotoSil(): Promise<Sonuc> {
  try {
    const r = await fetch("/api/profil/foto", { method: "DELETE", credentials: "same-origin" });
    if (r.status === 401) return { ok: false, hata: "Bu işlem için giriş yapmalısın." };
    if (!r.ok) return { ok: false, hata: "Fotoğraf kaldırılamadı." };
    const email = aktifKullanici()?.email;
    if (email) avatarOnbellegeYaz(email, "");
    return { ok: true, url: "" };
  } catch {
    return { ok: false, hata: "Sunucuya ulaşılamadı." };
  }
}
