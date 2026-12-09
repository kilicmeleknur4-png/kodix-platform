// DOSYA YOLU: app/auth.ts
// app/auth.ts
import { olayBildir } from "@/app/lib/olaybildir";

export type Rol = "egitmen" | "ogrenci";

export type Kullanici = {
  ad: string;
  email: string;
  rol: Rol;
};

type KayitliKullanici = Kullanici & { sifre: string };

function kayitlariOku(): KayitliKullanici[] {
  try {
    return JSON.parse(localStorage.getItem("kayitliKullanicilar") || "[]");
  } catch {
    return [];
  }
}

// Kayıt sayfası çağırır. Hata varsa metin döner, başarılıysa "" döner.
export function kayitOl(ad: string, email: string, sifre: string, rol: Rol): string {
  const mail = email.trim().toLowerCase();
  const liste = kayitlariOku();
  if (liste.some((k) => k.email === mail)) {
    return "Bu e-posta ile zaten bir hesap var.";
  }
  liste.push({ ad: ad.trim(), email: mail, sifre, rol });
  localStorage.setItem("kayitliKullanicilar", JSON.stringify(liste));
  olayBildir("kayit", mail, ad.trim(), rol);
  return "";
}

export function girisYap(email: string, sifre: string): string {
  const mail = email.trim().toLowerCase();

  if (!mail || !sifre) {
    return "E-posta ve şifre gerekli.";
  }

  const liste = kayitlariOku();
  const kayitli = liste.find((k) => k.email.trim().toLowerCase() === mail);

  // GÜVENLİK (kullanıcı adı tespiti / user enumeration):
  // "Hesap bulunamadı" ve "Şifre hatalı" gibi iki ayrı mesaj, saldırgana hangi
  // e-postaların sitede kayıtlı olduğunu söyler. İki durumda da AYNI mesaj verilir.
  if (!kayitli || kayitli.sifre !== sifre) {
    return "E-posta veya şifre hatalı.";
  }

  const kullanici: Kullanici = {
    ad: kayitli.ad?.trim() || "Kullanıcı",
    email: kayitli.email.trim().toLowerCase(),
    rol: kayitli.rol === "egitmen" ? "egitmen" : "ogrenci",
  };

  localStorage.setItem("aktifKullanici", JSON.stringify(kullanici));
  localStorage.setItem("girisYapti", "1");

  window.dispatchEvent(new Event("auth-degisti"));

  olayBildir("giris", kullanici.email, kullanici.ad, kullanici.rol);

  return "";
}

export function cikisYap() {
  // Çıkışı da kaydet (kullanıcı bilgisi silinmeden ÖNCE okunmalı)
  const aktif = aktifKullanici();
  if (aktif?.email) {
    olayBildir("cikis", aktif.email, aktif.ad, aktif.rol);
  }

  localStorage.removeItem("aktifKullanici");
  localStorage.removeItem("girisYapti");
  window.dispatchEvent(new Event("auth-degisti"));
}

export function girisVarMi(): boolean {
  return localStorage.getItem("girisYapti") === "1";
}

export function aktifKullanici(): Kullanici | null {
  try {
    const veri = JSON.parse(localStorage.getItem("aktifKullanici") || "null");

    if (!veri) return null;

    return {
      ad: typeof veri.ad === "string" && veri.ad.trim() ? veri.ad : "Kullanıcı",
      email: typeof veri.email === "string" ? veri.email : "",
      rol: veri.rol === "egitmen" ? "egitmen" : "ogrenci",
    };
  } catch {
    return null;
  }
}

export function adSoyadGuncelle(yeniAd: string): string {
  const ad = yeniAd.trim().replace(/\s+/g, " ");

  if (ad.length < 2) {
    return "Ad ve soyad en az 2 karakter olmalıdır.";
  }

  const aktif = aktifKullanici();

  if (!aktif || !aktif.email) {
    return "Aktif kullanıcı bulunamadı.";
  }

  const liste = kayitlariOku();

  const indeks = liste.findIndex(
    (k) => k.email.trim().toLowerCase() === aktif.email.trim().toLowerCase()
  );

  if (indeks === -1) {
    return "Kayıtlı hesap bulunamadı.";
  }

  liste[indeks] = { ...liste[indeks], ad };

  localStorage.setItem("kayitliKullanicilar", JSON.stringify(liste));

  const guncelKullanici: Kullanici = { ...aktif, ad };

  localStorage.setItem("aktifKullanici", JSON.stringify(guncelKullanici));

  window.dispatchEvent(new Event("auth-degisti"));

  return "";
}