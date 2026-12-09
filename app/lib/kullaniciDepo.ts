// app/lib/kullaniciDepo.ts
import { promises as fs } from "fs";
import path from "path";

export type Olay = "kayit" | "giris" | "cikis";

export type KullaniciKaydi = {
  email: string;
  ad: string;
  rol: string;
  ilkGiris: string;
  sonGiris: string;
  sonCikis?: string;
  girisSayisi: number;
  kayitMi: boolean;
};

/** Her giriş, çıkış ve kayıt olayı ayrı bir satır olarak tutulur. */
export type OturumKaydi = {
  zaman: string;
  olay: Olay;
  email: string;
  ad: string;
  rol: string;
};

const KLASOR = path.join(process.cwd(), "data");
const KULLANICI_DOSYA = path.join(KLASOR, "kullanicilar.json");
const OTURUM_DOSYA = path.join(KLASOR, "oturum-kayitlari.json");

// Dosya sonsuza kadar büyümesin: en yeni 5000 olay saklanır
const EN_FAZLA_KAYIT = 5000;

/* ------------------------------------------------------------------ */
/*  Yazma kuyruğu                                                      */
/*  Aynı anda gelen iki olay (ör. çıkış + hemen ardından giriş) aynı   */
/*  dosyayı okuyup birbirinin üzerine yazmasın diye yazmalar sıraya    */
/*  alınır. Geliştirme modunda modül yeniden yüklense de kuyruk tek    */
/*  kalsın diye globalThis üzerinde tutulur.                           */
/* ------------------------------------------------------------------ */

const g = globalThis as unknown as { __kullaniciDepoKuyruk?: Promise<unknown> };

function sirayla<T>(is: () => Promise<T>): Promise<T> {
  const onceki = g.__kullaniciDepoKuyruk ?? Promise.resolve();
  const sonuc = onceki.then(is, is);
  g.__kullaniciDepoKuyruk = sonuc.catch(() => undefined);
  return sonuc;
}

/* ------------------------------------------------------------------ */
/*  Dosya okuma / yazma                                                */
/* ------------------------------------------------------------------ */

/**
 * Okuma için: dosya yoksa veya bozuksa varsayılanı döner (admin listesi boş görünür, çökmez).
 */
async function jsonOku<T>(dosya: string, varsayilan: T): Promise<T> {
  try {
    return JSON.parse((await fs.readFile(dosya, "utf-8")).replace(/^\uFEFF/, "")) as T;
  } catch {
    return varsayilan;
  }
}

/**
 * Yazmadan önceki okuma için: dosya YOKSA varsayılanı döner,
 * ama dosya VAR ve okunamıyorsa hata fırlatır.
 * (Eskiden bozuk okuma [] sayılıyor, ardından [] + yeni kayıt yazılıp tüm geçmiş siliniyordu.)
 */
async function jsonOkuKesin<T>(dosya: string, varsayilan: T): Promise<T> {
  let metin: string;
  try {
    metin = await fs.readFile(dosya, "utf-8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return varsayilan;
    throw e;
  }
  metin = metin.replace(/^\uFEFF/, ""); // Windows Not Defteri'nin eklediği BOM karakteri
  if (!metin.trim()) return varsayilan;
  return JSON.parse(metin) as T; // bozuksa hata fırlatır, dosyanın üzerine yazılmaz
}

/**
 * Önce geçici dosyaya yazar, sonra adını değiştirir.
 * Böylece okuyan biri hiçbir zaman yarım yazılmış bir dosya görmez.
 */
async function jsonYaz(dosya: string, veri: unknown) {
  await fs.mkdir(KLASOR, { recursive: true });
  const icerik = JSON.stringify(veri, null, 2);
  const gecici = `${dosya}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(gecici, icerik, "utf-8");
  try {
    await fs.rename(gecici, dosya);
  } catch {
    // Windows'ta dosya o an başka bir işlem tarafından açıksa rename başarısız olabilir
    await fs.writeFile(dosya, icerik, "utf-8");
    await fs.rm(gecici, { force: true });
  }
}

/* ------------------------------------------------------------------ */
/*  Dışa açık fonksiyonlar                                             */
/* ------------------------------------------------------------------ */

export async function kullanicilariOku(): Promise<KullaniciKaydi[]> {
  return jsonOku<KullaniciKaydi[]>(KULLANICI_DOSYA, []);
}

/** Tüm giriş/çıkış/kayıt olayları, en yenisi en üstte. */
export async function oturumKayitlariniOku(): Promise<OturumKaydi[]> {
  const liste = await jsonOku<OturumKaydi[]>(OTURUM_DOSYA, []);
  return [...liste].sort((a, b) => +new Date(b.zaman) - +new Date(a.zaman));
}

export function olayKaydet(olay: Olay, email: string, ad: string, rol: string) {
  return sirayla(async () => {
    const simdi = new Date().toISOString();

    // Yönetici olayları sadece olay geçmişine yazılır; kullanıcı listesinde görünmez
    if (rol === "admin") {
      const kayitlar = await jsonOkuKesin<OturumKaydi[]>(OTURUM_DOSYA, []);
      kayitlar.push({ zaman: simdi, olay, email, ad, rol });
      await jsonYaz(OTURUM_DOSYA, kayitlar.slice(-EN_FAZLA_KAYIT));
      return;
    }

    /* ----- 1) Kullanıcı özeti (admin "Kullanıcı Analitiği" tablosu) ----- */
    const liste = await jsonOkuKesin<KullaniciKaydi[]>(KULLANICI_DOSYA, []);
    let k = liste.find((x) => x.email === email);

    if (k) {
      if (ad) k.ad = ad;
      if (rol) k.rol = rol;

      if (olay === "cikis") {
        k.sonCikis = simdi;
      } else {
        k.sonGiris = simdi;
        if (olay === "giris") k.girisSayisi = (k.girisSayisi || 0) + 1;
      }
    } else {
      k = {
        email,
        ad: ad || email.split("@")[0],
        rol: rol || "ogrenci",
        ilkGiris: simdi,
        sonGiris: simdi,
        ...(olay === "cikis" ? { sonCikis: simdi } : {}),
        girisSayisi: olay === "giris" ? 1 : 0,
        kayitMi: olay === "kayit",
      };
      liste.push(k);
    }

    await jsonYaz(KULLANICI_DOSYA, liste);

    /* ----- 2) Olay geçmişi (her giriş/çıkış ayrı satır) ----- */
    const kayitlar = await jsonOkuKesin<OturumKaydi[]>(OTURUM_DOSYA, []);
    kayitlar.push({
      zaman: simdi,
      olay,
      email,
      ad: ad || k.ad,
      rol: rol || k.rol,
    });

    await jsonYaz(OTURUM_DOSYA, kayitlar.slice(-EN_FAZLA_KAYIT));
  });
}