export type Rol = "egitmen" | "ogrenci";

export type Kullanici = {
  ad: string;
  email: string;
  rol: Rol;
};

type SunucuHesabi = Kullanici & { foto: string | null };

const AKTIF = "aktifKullanici";
const GIRIS = "girisYapti";
const PROFIL_ON_EK = "profil:v2:";

if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("kayitliKullanicilar");
    localStorage.removeItem("kurslar:sepet:misafir");
  } catch {
  }
}

async function istek(url: string, secenek: RequestInit = {}) {
  const r = await fetch(url, {
    credentials: "same-origin",
    ...secenek,
    headers: { "Content-Type": "application/json", ...(secenek.headers ?? {}) },
  });
  const govde = await r.json().catch(() => ({}));
  return { ok: r.ok, durum: r.status, govde };
}

function rolDuzelt(r: unknown): Rol {
  return r === "egitmen" ? "egitmen" : "ogrenci";
}

export function avatarOnbellegeYaz(email: string, url: string | null) {
  try {
    const anahtar = `${PROFIL_ON_EK}${email.trim().toLowerCase()}`;
    const eski = JSON.parse(localStorage.getItem(anahtar) || "{}");
    const veri = eski && typeof eski === "object" ? eski : {};
    if ((veri.avatarUrl ?? "") === (url ?? "")) return;
    localStorage.setItem(anahtar, JSON.stringify({ ...veri, email, avatarUrl: url ?? "" }));
    window.dispatchEvent(new Event("profil-guncellendi"));
  } catch {
  }
}

function onbellegeYaz(h: SunucuHesabi) {
  const kullanici: Kullanici = {
    ad: h.ad?.trim() || "Kullanıcı",
    email: String(h.email ?? "").trim().toLowerCase(),
    rol: rolDuzelt(h.rol),
  };
  localStorage.setItem(AKTIF, JSON.stringify(kullanici));
  localStorage.setItem(GIRIS, "1");
  avatarOnbellegeYaz(kullanici.email, h.foto);
  window.dispatchEvent(new Event("auth-degisti"));
}

function onbellegiTemizle() {
  localStorage.removeItem(AKTIF);
  localStorage.removeItem(GIRIS);
  window.dispatchEvent(new Event("auth-degisti"));
}

export async function kayitOl(ad: string, email: string, sifre: string): Promise<string> {
  try {
    const { ok, govde } = await istek("/api/auth/kayit", {
      method: "POST",
      body: JSON.stringify({ ad, email, sifre }),
    });
    return ok ? "" : govde?.error || "Kayıt yapılamadı.";
  } catch {
    return "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.";
  }
}

export async function girisYap(email: string, sifre: string): Promise<string> {
  if (!email.trim() || !sifre) return "E-posta ve şifre gerekli.";
  try {
    const { ok, govde } = await istek("/api/auth/giris", {
      method: "POST",
      body: JSON.stringify({ email, sifre }),
    });
    if (!ok) return govde?.error || "E-posta veya şifre hatalı.";
    onbellegeYaz(govde.data);
    return "";
  } catch {
    return "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.";
  }
}

export async function cikisYap(): Promise<void> {
  try {
    await istek("/api/auth/cikis", { method: "POST" });
  } catch {
  }
  onbellegiTemizle();
}

export async function oturumuDogrula(): Promise<Kullanici | null> {
  if (!girisVarMi()) return null;
  try {
    const { ok, durum, govde } = await istek("/api/auth/ben", { cache: "no-store" });
    if (ok && govde?.data) {
      onbellegeYaz(govde.data);
      return aktifKullanici();
    }
    if (durum === 401 && girisVarMi()) onbellegiTemizle();
  } catch {
  }
  return null;
}

export function girisVarMi(): boolean {
  try {
    return localStorage.getItem(GIRIS) === "1";
  } catch {
    return false;
  }
}

export function aktifKullanici(): Kullanici | null {
  try {
    const veri = JSON.parse(localStorage.getItem(AKTIF) || "null");
    if (!veri) return null;
    return {
      ad: typeof veri.ad === "string" && veri.ad.trim() ? veri.ad : "Kullanıcı",
      email: typeof veri.email === "string" ? veri.email : "",
      rol: rolDuzelt(veri.rol),
    };
  } catch {
    return null;
  }
}

export async function adSoyadGuncelle(yeniAd: string): Promise<string> {
  const ad = yeniAd.trim().replace(/\s+/g, " ");
  if (ad.length < 2) return "Ad ve soyad en az 2 karakter olmalıdır.";
  try {
    const { ok, durum, govde } = await istek("/api/auth/profil", {
      method: "PATCH",
      body: JSON.stringify({ ad }),
    });
    if (durum === 401) {
      onbellegiTemizle();
      return "Oturumunuz sona ermiş. Lütfen tekrar giriş yapın.";
    }
    if (!ok) return govde?.error || "Ad güncellenemedi.";
    onbellegeYaz(govde.data);
    return "";
  } catch {
    return "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.";
  }
}
