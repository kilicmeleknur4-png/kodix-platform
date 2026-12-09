// DOSYA YOLU: app/auth.ts
// app/auth.ts
// TARAYICI TARAFI kimlik doğrulama yardımcıları.
//
// GÜVENLİK NOTU (Hafta 4, 11, 12):
//   Eskiden bütün hesaplar ve şifreler (açık metin) localStorage'da tutuluyordu
//   ve giriş kontrolü tarayıcıda yapılıyordu. Artık:
//     - Kayıt, giriş ve çıkış SUNUCUDAKİ /api/auth/* uç noktalarında yapılır.
//     - Şifre tarayıcıda hiçbir yere kaydedilmez.
//     - Oturum, JavaScript'in okuyamadığı HttpOnly bir çerezdedir.
//   localStorage'da yalnızca ad / e-posta / rol gibi GÖRÜNTÜLEME bilgisi kalır.
//   Bu bilgi elle değiştirilse bile bir işe yaramaz: sunucu yetkiyi kendi
//   kaydına göre verir ve oturumuDogrula() sayfa açılınca önbelleği düzeltir.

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

// Eski sürümden kalan, şifreleri açık metin içeren listeyi tarayıcıdan temizle.
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("kayitliKullanicilar");
  } catch {
    /* localStorage kapalı olabilir */
  }
}

/* ------------------------- Yardımcılar ------------------------- */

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

/** Profil fotoğrafının adresini, sayfaların okuduğu profil kaydına yazar. */
export function avatarOnbellegeYaz(email: string, url: string | null) {
  try {
    const anahtar = `${PROFIL_ON_EK}${email.trim().toLowerCase()}`;
    const eski = JSON.parse(localStorage.getItem(anahtar) || "{}");
    const veri = eski && typeof eski === "object" ? eski : {};
    if ((veri.avatarUrl ?? "") === (url ?? "")) return;
    localStorage.setItem(anahtar, JSON.stringify({ ...veri, email, avatarUrl: url ?? "" }));
    window.dispatchEvent(new Event("profil-guncellendi"));
  } catch {
    /* yoksay */
  }
}

/** Sunucudan gelen hesabı görüntüleme önbelleğine yazar. */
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

/* ------------------------- Dışa açık fonksiyonlar ------------------------- */

/** Kayıt sayfası çağırır. Hata varsa metin, başarılıysa "" döner. */
export async function kayitOl(ad: string, email: string, sifre: string): Promise<string> {
  try {
    const { ok, govde } = await istek("/api/auth/kayit", {
      method: "POST",
      body: JSON.stringify({ ad, email, sifre }), // rol GÖNDERİLMEZ; sunucu belirler
    });
    return ok ? "" : govde?.error || "Kayıt yapılamadı.";
  } catch {
    return "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.";
  }
}

/** Giriş sayfası çağırır. Hata varsa metin, başarılıysa "" döner. */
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
    /* sunucuya ulaşılamasa da yerel önbellek temizlenir */
  }
  onbellegiTemizle();
}

/**
 * Oturumu sunucuya sorar ve yerel önbelleği sunucunun cevabına göre düzeltir.
 * Navbar her sayfa açılışında çağırır. localStorage'da rol elle "admin" ya da
 * "egitmen" yapılmışsa burada sunucudaki gerçek değerle değiştirilir.
 */
export async function oturumuDogrula(): Promise<Kullanici | null> {
  // Hiç giriş yapılmamışsa sunucuya sormaya gerek yok (oturum çerezi zaten girişte verilir).
  if (!girisVarMi()) return null;
  try {
    const { ok, durum, govde } = await istek("/api/auth/ben", { cache: "no-store" });
    if (ok && govde?.data) {
      onbellegeYaz(govde.data);
      return aktifKullanici();
    }
    if (durum === 401 && girisVarMi()) onbellegiTemizle();
  } catch {
    /* ağ hatasında önbelleğe dokunma */
  }
  return null;
}

/** Görüntüleme amaçlıdır. Yetki kararı için KULLANILMAZ; yetkiyi sunucu verir. */
export function girisVarMi(): boolean {
  try {
    return localStorage.getItem(GIRIS) === "1";
  } catch {
    return false;
  }
}

/** Görüntüleme amaçlı önbellek (ad, e-posta, rol). Yetki kararı için KULLANILMAZ. */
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

/** Kullanıcının kendi adını sunucuda günceller. Hata varsa metin, başarılıysa "" döner. */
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
