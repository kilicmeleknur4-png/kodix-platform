// DOSYA YOLU: app/admin/page.tsx
"use client";
import { useCeviri } from "@/app/ceviri";
import { useEffect, useState, type FormEvent } from "react";

type Kurs = {
  slug: string; baslik: string; kategori?: string; egitmen?: string; unvan?: string;
  fiyat?: string; seviye?: number; ogrenci?: string | number; notlar?: string; gorsel?: string;
};
type Kullanici = {
  email: string; ad: string; rol?: string; ilkGiris: string; sonGiris: string; sonCikis?: string; girisSayisi: number;
};
type OturumKaydi = {
  zaman: string; olay: "kayit" | "giris" | "cikis"; email: string; ad: string; rol: string;
};
type Sekme = "ozet" | "kurslar" | "kullanicilar" | "ayarlar";

const OLAY_AD: Record<OturumKaydi["olay"], string> = { kayit: "Kayıt oldu", giris: "Giriş yaptı", cikis: "Çıkış yaptı" };
const OLAY_RENK: Record<OturumKaydi["olay"], string> = {
  kayit: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  giris: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  cikis: "bg-slate-500/10 text-slate-300 border-slate-500/20",
};

const KATEGORILER = ["Web Geliştirme", "Programlama", "Yapay Zeka", "Mobil Geliştirme", "Veri Bilimi"];
const SEVIYELER = ["Başlangıç", "Orta", "İleri"];
const BOS = {
  slug: "", baslik: "", kategori: KATEGORILER[0], egitmen: "", unvan: "",
  fiyat: "₺499", seviye: 1, ogrenci: "0", notlar: "", gorsel: "",
};

// Koyu tema ile uyumlu giriş alanı (önceden açık renkliydi, koyu panelde bembeyaz duruyordu)
const input =
  "w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-all focus:border-indigo-500 focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60";

function slugYap(s: string) {
  return s.toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Geçersiz/boş tarihte "Invalid Date" yazmasın
function tarih(s?: string) {
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
}

function zamanDamgasi(s?: string) {
  const oge = s ? new Date(s).getTime() : NaN;
  return Number.isNaN(oge) ? 0 : oge;
}

// Sunucu JSON dönmezse (ör. 500 HTML sayfası) çökmesin
async function hataMesajiAl(r: Response, varsayilan: string) {
  try {
    const j = await r.json();
    return j?.error ?? varsayilan;
  } catch {
    return varsayilan;
  }
}

type ListeSonucu<T> = { veri: T[]; hata: string | null };

// Hata olursa sessizce boş liste dönmesin; sebebini de bildirsin
async function listeGetir<T>(url: string, ad: string): Promise<ListeSonucu<T>> {
  try {
    const r = await fetch(url, { cache: "no-store" });
    if (r.status === 401 || r.status === 403) {
      return { veri: [], hata: `${ad}: yetkisiz (${r.status}). Sunucu oturumu tanımıyor.` };
    }
    if (!r.ok) return { veri: [], hata: `${ad}: sunucu hatası (${r.status}).` };
    const j = await r.json();
    return { veri: Array.isArray(j?.data) ? j.data : [], hata: null };
  } catch {
    return { veri: [], hata: `${ad}: sunucuya ulaşılamadı.` };
  }
}

// Şifre gücü: 0-4 puan
function sifreGucu(s: string) {
  const kurallar = [
    { ad: "En az 8 karakter", tamam: s.length >= 8 },
    { ad: "Büyük ve küçük harf", tamam: /[a-zçğıöşü]/.test(s) && /[A-ZÇĞİÖŞÜ]/.test(s) },
    { ad: "En az bir rakam", tamam: /\d/.test(s) },
    { ad: "En az bir sembol (!@#…)", tamam: /[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(s) },
  ];
  const puan = kurallar.filter((k) => k.tamam).length;
  const etiket = ["Çok zayıf", "Zayıf", "Orta", "İyi", "Güçlü"][puan];
  const renk = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"][puan];
  return { kurallar, puan, etiket, renk };
}

// Kullanıcı listesini giriş/çıkış kayıtlarından çıkarır.
// Böylece kullanıcılar API'si yoksa (404) veya boşsa da tablo dolar.
function kullanicilariTuret(kayitlar: OturumKaydi[]): Kullanici[] {
  const harita = new Map<string, Kullanici>();
  const sirali = [...kayitlar].sort((a, b) => zamanDamgasi(a.zaman) - zamanDamgasi(b.zaman));

  for (const o of sirali) {
    const email = (o.email || "").trim().toLowerCase();
    if (!email || o.rol === "admin") continue; // yönetici, kullanıcı listesinde sayılmaz

    const k = harita.get(email) ?? {
      email, ad: o.ad || "", rol: o.rol,
      ilkGiris: o.zaman, sonGiris: "", sonCikis: undefined, girisSayisi: 0,
    };
    if (o.ad) k.ad = o.ad; // en güncel ad
    if (o.olay === "giris") { k.sonGiris = o.zaman; k.girisSayisi += 1; }
    if (o.olay === "cikis") k.sonCikis = o.zaman;
    harita.set(email, k);
  }

  return Array.from(harita.values()).map((k) => ({ ...k, sonGiris: k.sonGiris || k.ilkGiris }));
}

const GIRIS_ZAMANI_KEY = "admin:girisZamani";
const ADMIN_GECMIS_KEY = "admin:oturumGecmisi";
const OTURUM_SURESI_MS = 24 * 60 * 60 * 1000;
const OTOMATIK_YENILEME_MS = 30 * 1000;

// Yöneticinin kendi panel oturumları (giriş, çıkış, nasıl kapandığı)
type AdminOturum = { giris: string; cikis?: string; kapanis?: "cikis" | "suresi-doldu" | "kapatilmadi" };

function adminGecmisOku(): AdminOturum[] {
  try {
    const v = JSON.parse(localStorage.getItem(ADMIN_GECMIS_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function adminGecmisYaz(liste: AdminOturum[]) {
  try { localStorage.setItem(ADMIN_GECMIS_KEY, JSON.stringify(liste.slice(-20))); } catch { /* yoksay */ }
}

// Açık kalmış son oturumu kapatır (çıkış, süre dolması veya yeni giriş nedeniyle)
function sonOturumuKapat(liste: AdminOturum[], zaman: string, kapanis: AdminOturum["kapanis"]) {
  const son = liste[liste.length - 1];
  if (son && !son.cikis && !son.kapanis) {
    liste[liste.length - 1] = { ...son, cikis: kapanis === "kapatilmadi" ? undefined : zaman, kapanis };
  }
  return liste;
}

// 3 sa 25 dk · 12 dk 40 sn · 45 sn
function sureYaz(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const sn = Math.floor(ms / 1000);
  const gun = Math.floor(sn / 86400);
  const sa = Math.floor((sn % 86400) / 3600);
  const dk = Math.floor((sn % 3600) / 60);
  const s = sn % 60;
  if (gun > 0) return `${gun} gün ${sa} sa`;
  if (sa > 0) return `${sa} sa ${dk} dk`;
  if (dk > 0) return `${dk} dk ${s} sn`;
  return `${s} sn`;
}

// Gerçek CSV kaçışı: tırnak "" olur; virgül, tırnak veya satır sonu varsa alan tırnağa alınır
function csvHucre(deger: unknown) {
  if (deger == null) return "";
  const metin = typeof deger === "object" ? JSON.stringify(deger) : String(deger);
  return /[",\n\r;]/.test(metin) ? `"${metin.replace(/"/g, '""')}"` : metin;
}

function csvIndir(veri: Record<string, unknown>[], dosyaAdi: string) {
  if (veri.length === 0) {
    alert("İndirilecek veri yok!");
    return;
  }
  // Tüm kayıtlardaki alanları topla (sadece ilk kayda bakınca eksik sütun oluyordu)
  const basliklar = Array.from(new Set(veri.flatMap((v) => Object.keys(v))));
  const satirlar = [
    basliklar.map(csvHucre).join(","),
    ...veri.map((item) => basliklar.map((b) => csvHucre(item[b])).join(",")),
  ];
  const blob = new Blob(["﻿" + satirlar.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${dosyaAdi}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url); // bellek sızıntısını önle
}

export default function AdminSayfasi() {
  const t = useCeviri();
  const [girdi, setGirdi] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [sifre, setSifre] = useState("");
  const [girisHata, setGirisHata] = useState("");
  const [hata, setHata] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [sekme, setSekme] = useState<Sekme>("ozet");
  const [kurslar, setKurslar] = useState<Kurs[]>([]);
  const [kullanicilar, setKullanicilar] = useState<Kullanici[]>([]);
  const [oturumlar, setOturumlar] = useState<OturumKaydi[]>([]);
  const [olayFiltre, setOlayFiltre] = useState<"hepsi" | "admin" | OturumKaydi["olay"]>("hepsi");
  const [ara, setAra] = useState("");
  const [form, setForm] = useState(BOS);
  const [duzenlenen, setDuzenlenen] = useState<string | null>(null);

  const [eskiSifre, setEskiSifre] = useState("");
  const [yeniSifre, setYeniSifre] = useState("");
  const [sifreMesaj, setSifreMesaj] = useState("");
  const [sifreHata, setSifreHata] = useState("");
  const [yeniSifreTekrar, setYeniSifreTekrar] = useState("");
  const [sifreGoster, setSifreGoster] = useState(false);
  const [sifreGonderiliyor, setSifreGonderiliyor] = useState(false);
  const [yuklemeHatalari, setYuklemeHatalari] = useState<string[]>([]);
  const [girisZamani, setGirisZamani] = useState<string | null>(null);
  const [simdi, setSimdi] = useState(() => Date.now());
  const [sonGuncelleme, setSonGuncelleme] = useState<number | null>(null);
  const [adminGecmis, setAdminGecmis] = useState<AdminOturum[]>([]);
  const [olayHatasi, setOlayHatasi] = useState("");
  const [teshis, setTeshis] = useState<Record<string, unknown> | null>(null);
  const [baglantiTest, setBaglantiTest] = useState<{ durum: "test" | "basarili" | "hata"; mesaj: string } | null>(null);

  // Verileri paralel yükle; biri başarısız olsa bile diğerleri gelir
  async function verileriYukle(): Promise<string[]> {
    const [k, u, o] = await Promise.all([
      listeGetir<Kurs>("/api/admin/kurslar", "Kurslar"),
      listeGetir<Kullanici>("/api/admin/kullanicilar", "Kullanıcılar"),
      listeGetir<OturumKaydi>("/api/admin/oturumlar", "Giriş/çıkış kayıtları"),
    ]);
    setKurslar(k.veri);
    setOturumlar(o.veri);

    const turetilen = kullanicilariTuret(o.veri);
    const kullaniciListesi = u.veri.length > 0 ? u.veri : turetilen;
    setKullanicilar(kullaniciListesi);

    // Kullanıcılar API'si hata verdi ama liste kayıtlardan çıkarılabildiyse uyarı gösterme
    const kullaniciHatasi = u.hata && turetilen.length === 0 ? u.hata : null;
    const hatalar = [k.hata, kullaniciHatasi, o.hata].filter((h): h is string => !!h);
    setYuklemeHatalari(hatalar);
    setSonGuncelleme(Date.now());
    return hatalar;
  }

  // Yöneticinin panel giriş/çıkışını da sunucudaki "Giriş / Çıkış Kayıtları"na yaz
  async function adminOlayiBildir(olay: "giris" | "cikis") {
    try {
      const r = await fetch("/api/admin/olay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ olay }),
      });
      if (!r.ok) {
        const mesaj = r.status === 404
          ? "Panel giriş/çıkışın kaydedilemedi: /api/admin/olay bulunamadı (404). route.ts dosyası app/api/admin/olay/ klasöründe mi?"
          : `Panel giriş/çıkışın kaydedilemedi (${r.status}): ${await hataMesajiAl(r, "bilinmeyen hata")}`;
        setOlayHatasi(mesaj);
        console.warn("[adminOlayiBildir]", mesaj);
      } else {
        setOlayHatasi("");
      }
    } catch {
      setOlayHatasi("Panel giriş/çıkışın kaydedilemedi: sunucuya ulaşılamadı.");
    }
  }

  // "Bağlantıyı test et": oturumu ve tüm admin uç noktalarını dener, sonucu gösterir
  async function baglantiyiTestEt() {
    if (baglantiTest?.durum === "test") return;
    setBaglantiTest({ durum: "test", mesaj: "Test ediliyor..." });
    const baslangic = performance.now();
    try {
      const r = await fetch("/api/admin/giris", { cache: "no-store" });
      if (!r.ok) {
        setBaglantiTest({ durum: "hata", mesaj: `Oturum geçersiz (${r.status}). Yeniden giriş yapmalısın.` });
        return;
      }
      const hatalar = await verileriYukle();
      try {
        const tr = await fetch("/api/admin/olay", { cache: "no-store" });
        if (tr.status === 404) {
          hatalar.push("Teşhis: /api/admin/olay bulunamadı (404). route.ts dosyasını app/api/admin/olay/ klasörüne koy.");
          setTeshis(null);
        } else if (tr.ok) {
          const tj = await tr.json();
          const d = (tj?.data ?? {}) as Record<string, unknown>;
          setTeshis(d);
          if (d.okuma !== "tamam") hatalar.push(`Kayıt dosyası okunamıyor: ${String(d.okuma)}`);
          if (d.yazma !== "tamam") hatalar.push(`data/ klasörüne yazılamıyor: ${String(d.yazma)}`);
        }
      } catch { /* teşhis isteğe bağlı */ }
      const ms = Math.round(performance.now() - baslangic);
      const saat = new Date().toLocaleTimeString("tr-TR");
      setBaglantiTest(
        hatalar.length === 0
          ? { durum: "basarili", mesaj: `✓ Bağlantı sağlıklı · tüm uç noktalar yanıt verdi, kayıt dosyası okunup yazılabiliyor · ${ms} ms · ${saat}` }
          : { durum: "hata", mesaj: `${hatalar.length} uç noktada sorun var (${ms} ms): ${hatalar.join(" ")}` }
      );
    } catch {
      setBaglantiTest({ durum: "hata", mesaj: "Sunucuya ulaşılamadı. Geliştirme sunucusu çalışıyor mu?" });
    }
  }

  async function oturumKontrolEt() {
    try {
      const r = await fetch("/api/admin/giris", { cache: "no-store" });
      if (r.ok) {
        setGirdi(true);
        await verileriYukle();
      } else {
        setGirdi(false);
        // Sunucu oturumu bitmiş ama tarayıcıda giriş zamanı kalmışsa: oturum süresi dolmuş demektir
        try {
          const eski = localStorage.getItem(GIRIS_ZAMANI_KEY);
          if (eski) {
            const bitisZamani = new Date(new Date(eski).getTime() + OTURUM_SURESI_MS).toISOString();
            const liste = sonOturumuKapat(adminGecmisOku(), bitisZamani, "suresi-doldu");
            adminGecmisYaz(liste);
            setAdminGecmis(liste);
            localStorage.removeItem(GIRIS_ZAMANI_KEY);
            setGirisZamani(null);
          }
        } catch { /* yoksay */ }
      }
    } catch {
      setGirdi(false);
    } finally {
      setYukleniyor(false);
    }
  }

  useEffect(() => {
    try { setGirisZamani(localStorage.getItem(GIRIS_ZAMANI_KEY)); } catch { /* yoksay */ }
    setAdminGecmis(adminGecmisOku());
    oturumKontrolEt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Oturum süresi sayacı: Güvenlik sekmesi açıkken her saniye güncellenir
  useEffect(() => {
    if (!girdi || sekme !== "ayarlar") return;
    setSimdi(Date.now());
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [girdi, sekme]);

  // Giriş/çıkış kayıtları kendiliğinden güncellensin:
  // 30 saniyede bir ve panele geri dönüldüğünde (sekme/pencere odağı) yeniden yükle
  useEffect(() => {
    if (!girdi) return;
    const yenile = () => {
      if (document.visibilityState === "visible") verileriYukle();
    };
    const id = setInterval(yenile, OTOMATIK_YENILEME_MS);
    window.addEventListener("focus", yenile);
    document.addEventListener("visibilitychange", yenile);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", yenile);
      document.removeEventListener("visibilitychange", yenile);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [girdi]);

  async function giris(e: FormEvent) {
    e.preventDefault();
    if (gonderiliyor) return;
    setGirisHata("");
    setGonderiliyor(true);
    try {
      const r = await fetch("/api/admin/giris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sifre }),
      });
      if (r.ok) {
        setSifre("");
        try {
          const simdi = new Date().toISOString();
          localStorage.setItem(GIRIS_ZAMANI_KEY, simdi);
          setGirisZamani(simdi);
          // Önceki oturum çıkış yapılmadan bırakıldıysa onu "kapatılmadı" olarak işaretle
          const liste = sonOturumuKapat(adminGecmisOku(), simdi, "kapatilmadi");
          liste.push({ giris: simdi });
          adminGecmisYaz(liste);
          setAdminGecmis(adminGecmisOku());
        } catch { /* yoksay */ }
        await adminOlayiBildir("giris");
        setGirdi(true);
        await verileriYukle();
      } else {
        setGirisHata(await hataMesajiAl(r, "Şifre yanlış."));
      }
    } catch {
      setGirisHata("Sunucuya ulaşılamadı.");
    } finally {
      setGonderiliyor(false);
    }
  }

  function sekmeyeGec(id: Sekme) {
    setSekme(id);
    setAra(""); // masaüstünde sıfırlanıyordu, mobilde sıfırlanmıyordu
  }

  function duzenle(k: Kurs) {
    setForm({
      slug: k.slug,
      baslik: k.baslik ?? "",
      kategori: k.kategori ?? KATEGORILER[0],
      egitmen: k.egitmen ?? "",
      unvan: k.unvan ?? "",
      fiyat: k.fiyat ?? "",
      seviye: k.seviye && k.seviye >= 1 && k.seviye <= SEVIYELER.length ? k.seviye : 1,
      ogrenci: String(k.ogrenci ?? "0"),
      notlar: k.notlar ?? "",
      gorsel: k.gorsel ?? "",
    });
    setDuzenlenen(k.slug);
    setHata(""); setMesaj("");
    setSekme("kurslar");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function iptal() {
    setForm(BOS);
    setDuzenlenen(null);
    setHata(""); setMesaj("");
  }

  async function kaydet(e: FormEvent) {
    e.preventDefault();
    if (gonderiliyor) return;
    setHata(""); setMesaj("");

    const baslik = form.baslik.trim();
    const slug = (duzenlenen ?? (form.slug.trim() || slugYap(baslik)));
    if (!baslik) { setHata("Başlık boş olamaz."); return; }
    if (!slug) { setHata("Geçerli bir slug oluşturulamadı."); return; }
    if (!duzenlenen && kurslar.some((k) => k.slug === slug)) {
      setHata(`"${slug}" slug'ı zaten kullanılıyor.`);
      return;
    }

    const veri = { ...form, baslik, slug, seviyeAd: SEVIYELER[form.seviye - 1] ?? SEVIYELER[0] };

    setGonderiliyor(true);
    try {
      const r = duzenlenen
        ? await fetch(`/api/admin/kurslar/${encodeURIComponent(duzenlenen)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(veri),
          })
        : await fetch("/api/admin/kurslar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(veri),
          });

      if (r.ok) {
        setMesaj(duzenlenen ? "Kurs güncellendi ✓" : "Kurs eklendi ✓");
        setForm(BOS);
        setDuzenlenen(null);
        await verileriYukle();
      } else {
        setHata(await hataMesajiAl(r, "Bir hata oluştu."));
      }
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally {
      setGonderiliyor(false);
    }
  }

  async function sil(slug: string) {
    if (!confirm(`"${slug}" kursu silinsin mi? Bu işlem geri alınamaz.`)) return;
    setHata(""); setMesaj("");
    try {
      const r = await fetch(`/api/admin/kurslar/${encodeURIComponent(slug)}`, { method: "DELETE" });
      if (!r.ok) {
        setHata(await hataMesajiAl(r, "Kurs silinemedi."));
        return;
      }
      if (duzenlenen === slug) iptal();
      setMesaj("Kurs silindi ✓");
      await verileriYukle();
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    }
  }

  async function sifreGuncelle(e: FormEvent) {
    e.preventDefault();
    if (sifreGonderiliyor) return;
    setSifreHata(""); setSifreMesaj("");

    if (sifreGucu(yeniSifre).puan < 3) { setSifreHata("Yeni şifre yeterince güçlü değil. Aşağıdaki kuralların en az üçünü karşılamalı."); return; }
    if (yeniSifre !== yeniSifreTekrar) { setSifreHata("Yeni şifreler birbiriyle eşleşmiyor."); return; }
    if (yeniSifre === eskiSifre) { setSifreHata("Yeni şifre eskisiyle aynı olamaz."); return; }

    setSifreGonderiliyor(true);
    try {
      const r = await fetch("/api/admin/sifre", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eskiSifre, yeniSifre }),
      });
      if (r.ok) {
        setSifreMesaj("Şifre başarıyla güncellendi ✓");
        setEskiSifre(""); setYeniSifre(""); setYeniSifreTekrar("");
      } else {
        setSifreHata(await hataMesajiAl(r, "Şifre güncellenemedi."));
      }
    } catch {
      setSifreHata("Sunucuya ulaşılamadı.");
    } finally {
      setSifreGonderiliyor(false);
    }
  }

  async function cikis() {
    await adminOlayiBildir("cikis"); // oturum silinmeden ÖNCE yazılmalı
    try {
      await fetch("/api/admin/giris", { method: "DELETE" });
    } catch {
      // yine de arayüzden çık
    }
    // Çıkışta veriler hafızada kalmasın
    setKurslar([]); setKullanicilar([]); setOturumlar([]);
    setForm(BOS); setDuzenlenen(null);
    setHata(""); setMesaj(""); setAra("");
    setSekme("ozet");
    setYuklemeHatalari([]);
    setBaglantiTest(null);
    try {
      const liste = sonOturumuKapat(adminGecmisOku(), new Date().toISOString(), "cikis");
      adminGecmisYaz(liste);
      setAdminGecmis(liste);
      localStorage.removeItem(GIRIS_ZAMANI_KEY);
    } catch { /* yoksay */ }
    setGirisZamani(null);
    setGirdi(false);
  }

  if (yukleniyor) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        <p>{t("Yükleniyor...")}</p>
      </main>
    );
  }

  if (!girdi) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950"></div>
        <form onSubmit={giris} className="relative w-full max-w-md space-y-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-600/10 text-xl font-bold text-indigo-400">
              ⚡
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">{t("Yönetim Paneli")}</h1>
            <p className="text-sm text-slate-400">{t("Devam etmek için yönetici şifresini girin")}</p>
          </div>
          <div className="space-y-4">
            <input type="password" autoComplete="current-password" required
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              value={sifre} onChange={(e) => setSifre(e.target.value)} placeholder={t("Yönetici Şifresi")} autoFocus />
            {girisHata && <p className="text-center text-sm text-red-400">{t(girisHata)}</p>}
            <button type="submit" disabled={gonderiliyor}
              className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-60">
              {t(gonderiliyor ? "Kontrol ediliyor..." : "Giriş Yap")}
            </button>
          </div>
        </form>
      </main>
    );
  }

  const aranan = ara.trim().toLocaleLowerCase("tr-TR");
  const icerir = (...alanlar: (string | undefined)[]) =>
    alanlar.join(" ").toLocaleLowerCase("tr-TR").includes(aranan);

  const bugun = new Date().toDateString();
  const bugunGirenler = kullanicilar.filter((k) => {
    const oge = zamanDamgasi(k.sonGiris);
    return oge > 0 && new Date(oge).toDateString() === bugun;
  }).length;
  const filtreliKurs = kurslar.filter((k) => icerir(k.baslik, k.slug, k.egitmen, k.kategori));
  const filtreliKullanici = kullanicilar
    .filter((k) => icerir(k.ad, k.email))
    .sort((a, b) => zamanDamgasi(b.sonGiris) - zamanDamgasi(a.sonGiris));
  const filtreliOturum = oturumlar
    .filter((o) => olayFiltre === "hepsi" || (olayFiltre === "admin" ? o.rol === "admin" : o.olay === olayFiltre))
    .filter((o) => icerir(o.ad, o.email))
    .sort((a, b) => zamanDamgasi(b.zaman) - zamanDamgasi(a.zaman));
  const toplamGiris = oturumlar.filter((o) => o.olay === "giris" && o.rol !== "admin").length;
  const bugunPanelGirisi = oturumlar.filter((o) => {
    const oge = zamanDamgasi(o.zaman);
    return o.rol === "admin" && o.olay === "giris" && oge > 0 && new Date(oge).toDateString() === bugun;
  }).length;
  const kategoriListesi = Array.from(new Set([...KATEGORILER, form.kategori].filter(Boolean)));

  const SEKMELER: [Sekme, string, string, string][] = [
    ["ozet", "Özet & İstatistikler", "Özet", "📊"],
    ["kurslar", "Kurs Yönetimi", "Kurslar", "📚"],
    ["kullanicilar", "Kullanıcı Analitiği", "Kullanıcılar", "👥"],
    ["ayarlar", "Güvenlik & Ayarlar", "Ayarlar", "⚙️"],
  ];

  const csvButon = (veri: unknown[], ad: string) => (
    <button type="button" onClick={() => csvIndir(veri as Record<string, unknown>[], ad)}
      className="shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-300 transition-all hover:bg-slate-700">
      {t("📥 CSV İndir")}
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100">
      {/* Sol Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-slate-800 bg-slate-950/60 p-6 md:flex">
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white shadow-lg shadow-indigo-600/30">
              ⚡
            </div>
            <div>
              <h2 className="font-bold tracking-wide text-white">{t("Admin Panel")}</h2>
              <p className="text-xs text-slate-500">{t("Sistem Yönetimi")}</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {SEKMELER.map(([id, ad, , ikon]) => (
              <button key={id} type="button" onClick={() => sekmeyeGec(id)}
                aria-current={sekme === id ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  sekme === id
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                }`}>
                <span aria-hidden="true">{t(ikon)}</span>
                {t(ad)}
              </button>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-800/80 pt-4">
          <button type="button" onClick={cikis}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-400 transition-all hover:bg-red-500/10">
            <span aria-hidden="true">🚪</span>
            {t("Güvenli Çıkış")}
          </button>
        </div>
      </aside>

      {/* Ana İçerik Alanı */}
      <main className="min-w-0 flex-1 overflow-y-auto px-4 py-8 md:px-10">
        <div className="mx-auto max-w-5xl space-y-8">

          <div className="flex items-center justify-between border-b border-slate-800 pb-4 md:hidden">
            <h1 className="text-xl font-bold text-white">{t("Yönetim Paneli")}</h1>
            <button type="button" onClick={cikis} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-red-400">{t("Çıkış")}</button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 md:hidden">
            {SEKMELER.map(([id, , kisaAd]) => (
              <button key={id} type="button" onClick={() => sekmeyeGec(id)}
                className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-medium ${sekme === id ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300"}`}>
                {t(kisaAd)}
              </button>
            ))}
          </div>

          {yuklemeHatalari.length > 0 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              <p className="font-semibold text-amber-300">{t("Bazı veriler yüklenemedi")}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {yuklemeHatalari.map((h) => <li key={h}>{t(h)}</li>)}
              </ul>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={verileriYukle}
                  className="rounded-lg border border-amber-500/30 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/10">
                  {t("Tekrar dene")}
                </button>
                <button type="button" onClick={cikis}
                  className="rounded-lg border border-amber-500/30 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/10">
                  {t("Çıkış yapıp yeniden giriş yap")}
                </button>
              </div>
            </div>
          )}

          {sekme === "ozet" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">{t("Genel Bakış")}</h1>
                <p className="mt-1 text-sm text-slate-400">{t("Platformun anlık istatistikleri ve genel durumu.")}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {([
                  ["Toplam Kurs", kurslar.length, "📚", "from-blue-500/10 to-indigo-500/10 border-blue-500/20"],
                  ["Kayıtlı Kullanıcı", kullanicilar.length, "👤", "from-emerald-500/10 to-teal-500/10 border-emerald-500/20"],
                  ["Toplam Giriş", toplamGiris, "🔑", "from-purple-500/10 to-pink-500/10 border-purple-500/20"],
                  ["Bugün Giriş Yapan", bugunGirenler, "⚡", "from-amber-500/10 to-orange-500/10 border-amber-500/20"],
                  ["Bugünkü Panel Girişlerim", bugunPanelGirisi, "🛡️", "from-indigo-500/10 to-sky-500/10 border-indigo-500/20"],
                ] as const).map(([ad, sayi, ikon, renk]) => (
                  <div key={ad} className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${renk} p-6 shadow-xl backdrop-blur-md`}>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t(ad)}</p>
                      <span className="text-xl" aria-hidden="true">{t(ikon)}</span>
                    </div>
                    <p className="mt-4 text-3xl font-extrabold text-white">{t(sayi)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sekme === "kurslar" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">{t("Kurs Yönetimi")}</h1>
                  <p className="mt-1 text-sm text-slate-400">{t("Yeni kurs ekleyin veya mevcut kursları güncelleyin.")}</p>
                </div>
                {t(csvButon(kurslar, "kurslar-listesi"))}
              </div>

              <form onSubmit={kaydet}
                className={`space-y-5 rounded-3xl border border-slate-800 bg-slate-950/40 p-6 shadow-2xl backdrop-blur-xl md:p-8 ${duzenlenen ? "ring-2 ring-indigo-500/50" : ""}`}>
                <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <h2 className="truncate text-base font-semibold text-white">
                    {t(duzenlenen ? `Kursu Düzenle: ${duzenlenen}` : "Yeni Kurs Ekle")}
                  </h2>
                  {duzenlenen && (
                    <span className="shrink-0 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
                      {t("Düzenleme Modu")}
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input className={input} placeholder={t("Başlık *")} value={form.baslik} required
                    onChange={(e) => setForm({
                      ...form, baslik: e.target.value,
                      slug: duzenlenen ? form.slug : slugYap(e.target.value),
                    })} />
                  <input className={input} placeholder={t("Slug (otomatik)")}
                    value={form.slug} disabled={!!duzenlenen}
                    onChange={(e) => setForm({ ...form, slug: slugYap(e.target.value) })} />
                  <select className={input} value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
                    {kategoriListesi.map((k) => <option key={k} value={k} className="bg-slate-900">{t(k)}</option>)}
                  </select>
                  <select className={input} value={form.seviye}
                    onChange={(e) => setForm({ ...form, seviye: Number(e.target.value) })}>
                    {SEVIYELER.map((s, i) => <option key={s} value={i + 1} className="bg-slate-900">{t(s)}</option>)}
                  </select>
                  <input className={input} placeholder={t("Eğitmen adı")} value={form.egitmen}
                    onChange={(e) => setForm({ ...form, egitmen: e.target.value })} />
                  <input className={input} placeholder={t("Eğitmen unvanı")} value={form.unvan}
                    onChange={(e) => setForm({ ...form, unvan: e.target.value })} />
                  <input className={input} placeholder={t("Fiyat (örn: ₺499)")} value={form.fiyat}
                    onChange={(e) => setForm({ ...form, fiyat: e.target.value })} />
                  <input className={input} placeholder={t("Öğrenci sayısı")} inputMode="numeric" value={form.ogrenci}
                    onChange={(e) => setForm({ ...form, ogrenci: e.target.value.replace(/\D/g, "") })} />
                </div>
                <input className={input} placeholder={t("Görsel adresi (örn: https://... veya /resim.png)")}
                  value={form.gorsel}
                  onChange={(e) => setForm({ ...form, gorsel: e.target.value })} />
                <textarea className={input} rows={4} placeholder={t("Notlar / açıklama")} value={form.notlar}
                  onChange={(e) => setForm({ ...form, notlar: e.target.value })} />

                {hata && <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{t(hata)}</p>}
                {mesaj && <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">{t(mesaj)}</p>}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={gonderiliyor}
                    className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-60">
                    {t(gonderiliyor ? "Kaydediliyor..." : duzenlenen ? "Değişiklikleri Kaydet" : "Kurs Ekle")}
                  </button>
                  {duzenlenen && (
                    <button type="button" onClick={iptal}
                      className="rounded-xl border border-slate-700 px-6 py-3 text-slate-300 transition-all hover:bg-slate-800">
                      {t("Vazgeç")}
                    </button>
                  )}
                </div>
              </form>

              <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950/40 p-6 shadow-2xl backdrop-blur-xl md:p-8">
                <input className={input} placeholder={t("Kurslarda ara...")} value={ara}
                  onChange={(e) => setAra(e.target.value)} />
                {filtreliKurs.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    {t(kurslar.length === 0 ? "Henüz kurs yok. Yukarıdaki formdan ekleyebilirsin." : "Aramayla eşleşen kurs yok.")}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-800/80">
                    {filtreliKurs.map((k) => (
                      <li key={k.slug} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                        <div className="flex min-w-0 items-center gap-4">
                          {k.gorsel && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={k.gorsel} alt="" className="h-12 w-16 shrink-0 rounded-xl border border-slate-800 object-cover"
                              onError={(e) => { e.currentTarget.style.display = "none"; }} />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">{t(k.baslik)}</p>
                            <p className="mt-0.5 truncate text-xs text-slate-400">
                              {t([k.kategori, k.egitmen].filter(Boolean).join(" · "))}
                              {k.fiyat && <> · <span className="text-indigo-400">{t(k.fiyat)}</span></>}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button type="button" onClick={() => duzenle(k)}
                            className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-2 text-xs font-medium text-indigo-400 transition-all hover:bg-indigo-500/20">
                            {t("Düzenle")}
                          </button>
                          <button type="button" onClick={() => sil(k.slug)}
                            className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-400 transition-all hover:bg-red-500/20">
                            {t("Sil")}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {sekme === "kullanicilar" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">{t("Kullanıcı Analitiği")}</h1>
                  <p className="mt-1 text-sm text-slate-400">{t("Sisteme kayıtlı kullanıcıları ve etkinliklerini inceleyin.")}</p>
                </div>
                {t(csvButon(kullanicilar, "kullanici-analitigi"))}
              </div>

              <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-950/40 p-6 shadow-2xl backdrop-blur-xl md:p-8">
                <input className={input} placeholder={t("Ad veya e-posta ara...")} value={ara}
                  onChange={(e) => setAra(e.target.value)} />
                <p className="text-xs text-slate-500">{t("Toplam")}{" "}{t(kullanicilar.length)} {t("kullanıcı")}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="pb-3 pr-4 font-semibold">{t("Ad")}</th>
                        <th className="pb-3 pr-4 font-semibold">{t("E-posta")}</th>
                        <th className="pb-3 pr-4 font-semibold">{t("İlk Giriş")}</th>
                        <th className="pb-3 pr-4 font-semibold">{t("Son Giriş")}</th>
                        <th className="pb-3 pr-4 font-semibold">{t("Son Çıkış")}</th>
                        <th className="pb-3 font-semibold">{t("Giriş Sayısı")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {filtreliKullanici.map((k) => (
                        <tr key={k.email} className="transition-colors hover:bg-slate-900/40">
                          <td className="py-4 pr-4 font-medium text-white">{t(k.ad || "—")}</td>
                          <td className="pr-4 text-slate-400">{t(k.email)}</td>
                          <td className="whitespace-nowrap pr-4 text-slate-400">{t(tarih(k.ilkGiris))}</td>
                          <td className="whitespace-nowrap pr-4 text-slate-400">{t(tarih(k.sonGiris))}</td>
                          <td className="whitespace-nowrap pr-4 text-slate-400">{t(tarih(k.sonCikis))}</td>
                          <td><span className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-white">{t(k.girisSayisi ?? 0)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtreliKullanici.length === 0 && (
                    <p className="py-12 text-center text-sm text-slate-500">
                      {t(kullanicilar.length === 0
                        ? "Henüz kullanıcı yok. Sitede kayıt olup giriş yapınca burada görünür."
                        : "Aramayla eşleşen kullanıcı yok.")}
                    </p>
                  )}
                </div>
              </div>

              {/* ===== Giriş / çıkış kayıtları ===== */}
              <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-950/40 p-6 shadow-2xl backdrop-blur-xl md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">{t("Giriş / Çıkış Kayıtları")}</h2>
                    <p className="mt-1 text-sm text-slate-400">{t("Her giriş, çıkış ve kayıt tarih ve saatiyle, en yenisi en üstte.")}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t("Liste 30 saniyede bir kendiliğinden yenilenir.")}{" "}
                      {sonGuncelleme && <>{t("Son güncelleme:")}{" "}{t(new Date(sonGuncelleme).toLocaleTimeString("tr-TR"))}</>}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={verileriYukle}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-300 transition-all hover:bg-slate-700">
                      {t("↻ Yenile")}
                    </button>
                    {t(csvButon(oturumlar, "giris-cikis-kayitlari"))}
                  </div>
                </div>
                {olayHatasi && (
                  <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{t(olayHatasi)}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {([["hepsi", "Hepsi"], ["giris", "Girişler"], ["cikis", "Çıkışlar"], ["kayit", "Kayıtlar"], ["admin", "Yönetici"]] as const).map(([id, ad]) => (
                    <button key={id} type="button" onClick={() => setOlayFiltre(id)}
                      className={`rounded-xl px-4 py-2 text-xs font-medium transition-all ${
                        olayFiltre === id ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
                      }`}>
                      {t(ad)}
                    </button>
                  ))}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="pb-3 pr-4 font-semibold">{t("Zaman")}</th>
                        <th className="pb-3 pr-4 font-semibold">{t("Olay")}</th>
                        <th className="pb-3 pr-4 font-semibold">{t("Ad")}</th>
                        <th className="pb-3 font-semibold">{t("E-posta")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {filtreliOturum.slice(0, 200).map((o, i) => (
                        <tr key={`${o.zaman}-${o.email}-${i}`} className="transition-colors hover:bg-slate-900/40">
                          <td className="whitespace-nowrap py-3 pr-4 text-slate-400">{t(tarih(o.zaman))}</td>
                          <td className="pr-4">
                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${OLAY_RENK[o.olay] ?? OLAY_RENK.cikis}`}>
                              {t(OLAY_AD[o.olay] ?? o.olay)}
                            </span>
                          </td>
                          <td className="pr-4 font-medium text-white">
                            {t(o.ad || "—")}
                            {o.rol === "admin" && (
                              <span className="ml-2 rounded-md border border-indigo-500/20 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                                {t("Yönetici")}
                              </span>
                            )}
                          </td>
                          <td className="text-slate-400">{t(o.email)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtreliOturum.length === 0 && (
                    <p className="py-12 text-center text-sm text-slate-500">
                      {t(oturumlar.length === 0
                        ? "Henüz kayıt yok. Sitede giriş veya çıkış yapılınca burada görünür."
                        : "Filtreyle eşleşen kayıt yok.")}
                    </p>
                  )}
                  {filtreliOturum.length > 200 && (
                    <p className="pt-4 text-center text-xs text-slate-500">
                      {t("Son 200 kayıt gösteriliyor. Tamamı için CSV indirebilirsin.")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {sekme === "ayarlar" && (() => {
            const guc = sifreGucu(yeniSifre);
            const eslesiyor = yeniSifreTekrar.length > 0 && yeniSifre === yeniSifreTekrar;
            const girisMs = girisZamani ? new Date(girisZamani).getTime() : NaN;
            const girisVar = Number.isFinite(girisMs);
            const bitis = girisVar ? new Date(girisMs + OTURUM_SURESI_MS) : null;
            const gecen = girisVar ? simdi - girisMs : NaN;
            const kalan = bitis ? bitis.getTime() - simdi : NaN;
            const gecmisSirali = [...adminGecmis].reverse();
            const kart = "rounded-3xl border border-slate-800 bg-slate-950/40 p-6 shadow-2xl backdrop-blur-xl md:p-8";
            const goz = (
              <button type="button" onClick={() => setSifreGoster((g) => !g)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-slate-400 hover:text-white"
                aria-label={t(sifreGoster ? "Şifreleri gizle" : "Şifreleri göster")}>
                {t(sifreGoster ? "Gizle" : "Göster")}
              </button>
            );

            return (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">{t("Güvenlik & Ayarlar")}</h1>
                  <p className="mt-1 text-sm text-slate-400">{t("Oturumunu, yönetici şifreni ve panelin güvenlik durumunu buradan yönet.")}</p>
                </div>

                {/* Durum kartları */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t("Oturum")}</p>
                    <p className="mt-3 flex items-center gap-2 text-lg font-bold text-white">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px] shadow-emerald-400/60" /> {t("Açık")}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{t("Giriş:")}{" "}{t(tarih(girisZamani ?? undefined))}</p>
                  </div>
                  <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t("Oturum Süresi")}</p>
                    <p className="mt-3 text-lg font-bold tabular-nums text-white">
                      {t(girisVar ? `Sitede ${sureYaz(gecen)}` : "—")}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {t(!bitis
                        ? "Giriş zamanı bilinmiyor"
                        : kalan > 0
                        ? `Kalan: ${sureYaz(kalan)} · Bitiş: ${tarih(bitis.toISOString())}`
                        : "Süre doldu, yeniden giriş yapmalısın")}
                    </p>
                    {girisVar && (
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full rounded-full bg-indigo-500 transition-all"
                          style={{ width: `${Math.min(100, Math.max(0, (gecen / OTURUM_SURESI_MS) * 100))}%` }} />
                      </div>
                    )}
                  </div>
                  <div className={`rounded-2xl border p-5 ${yuklemeHatalari.length ? "border-amber-500/30 bg-amber-500/5" : "border-slate-700 bg-slate-900/40"}`}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t("API Erişimi")}</p>
                    <p className="mt-3 text-lg font-bold text-white">{t(yuklemeHatalari.length ? "Sorunlu" : "Normal")}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {t(yuklemeHatalari.length ? `${yuklemeHatalari.length} uç noktada hata` : "Tüm admin uç noktaları yanıt veriyor")}
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                  {/* Şifre değiştir */}
                  <form onSubmit={sifreGuncelle} className={`${kart} space-y-5`}>
                    <div className="border-b border-slate-800 pb-4">
                      <h2 className="text-base font-semibold text-white">{t("Şifre Değiştir")}</h2>
                      <p className="mt-1 text-xs text-slate-400">{t("Güçlü ve başka yerde kullanmadığın bir şifre seç.")}</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label htmlFor="eskiSifre" className="mb-1.5 block text-xs font-medium text-slate-400">{t("Mevcut Şifre")}</label>
                        <div className="relative">
                          <input id="eskiSifre" type={sifreGoster ? "text" : "password"} autoComplete="current-password"
                            className={`${input} pr-20`} value={eskiSifre}
                            onChange={(e) => setEskiSifre(e.target.value)} placeholder={t("Mevcut şifren")} required />
                          {t(goz)}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="yeniSifre" className="mb-1.5 block text-xs font-medium text-slate-400">{t("Yeni Şifre")}</label>
                        <div className="relative">
                          <input id="yeniSifre" type={sifreGoster ? "text" : "password"} autoComplete="new-password"
                            className={`${input} pr-20`} value={yeniSifre}
                            onChange={(e) => setYeniSifre(e.target.value)} placeholder={t("Yeni şifre")} required />
                          {t(goz)}
                        </div>

                        {yeniSifre && (
                          <div className="mt-3 space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="grid flex-1 grid-cols-4 gap-1.5">
                                {[0, 1, 2, 3].map((i) => (
                                  <span key={i} className={`h-1.5 rounded-full transition-colors ${i < guc.puan ? guc.renk : "bg-slate-800"}`} />
                                ))}
                              </div>
                              <span className="w-20 text-right text-xs font-medium text-slate-300">{t(guc.etiket)}</span>
                            </div>
                            <ul className="grid gap-1.5 sm:grid-cols-2">
                              {guc.kurallar.map((k) => (
                                <li key={k.ad} className={`flex items-center gap-2 text-xs ${k.tamam ? "text-emerald-400" : "text-slate-500"}`}>
                                  <span aria-hidden="true">{t(k.tamam ? "✓" : "○")}</span>{t(k.ad)}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div>
                        <label htmlFor="yeniSifreTekrar" className="mb-1.5 block text-xs font-medium text-slate-400">{t("Yeni Şifre (Tekrar)")}</label>
                        <input id="yeniSifreTekrar" type={sifreGoster ? "text" : "password"} autoComplete="new-password"
                          className={`${input} ${yeniSifreTekrar && !eslesiyor ? "border-red-500/60" : ""}`} value={yeniSifreTekrar}
                          onChange={(e) => setYeniSifreTekrar(e.target.value)} placeholder={t("Yeni şifreyi tekrar yaz")} required />
                        {yeniSifreTekrar && (
                          <p className={`mt-1.5 text-xs ${eslesiyor ? "text-emerald-400" : "text-red-400"}`}>
                            {t(eslesiyor ? "✓ Şifreler eşleşiyor" : "Şifreler eşleşmiyor")}
                          </p>
                        )}
                      </div>
                    </div>

                    {sifreHata && <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{t(sifreHata)}</p>}
                    {sifreMesaj && <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">{t(sifreMesaj)}</p>}

                    <button type="submit" disabled={sifreGonderiliyor}
                      className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-60">
                      {t(sifreGonderiliyor ? "Güncelleniyor..." : "Şifreyi Güncelle")}
                    </button>
                  </form>

                  <div className="space-y-6">
                    {/* Oturum yönetimi */}
                    <div className={`${kart} space-y-4`}>
                      <div>
                        <h2 className="text-base font-semibold text-white">{t("Oturum Yönetimi")}</h2>
                        <p className="mt-1 text-xs text-slate-400">{t("Ortak bir bilgisayardaysan işin bitince çıkış yap.")}</p>
                      </div>
                      <dl className="space-y-2.5 text-sm">
                        <div className="flex justify-between gap-4"><dt className="text-slate-400">{t("Giriş zamanı")}</dt><dd className="text-slate-200">{t(tarih(girisZamani ?? undefined))}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-400">{t("Sitede geçen süre")}</dt><dd className="tabular-nums text-slate-200">{t(girisVar ? sureYaz(gecen) : "—")}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-400">{t("Kalan süre")}</dt><dd className="tabular-nums text-slate-200">{t(!bitis ? "—" : kalan > 0 ? sureYaz(kalan) : "Doldu")}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-400">{t("Oturum bitişi")}</dt><dd className="text-slate-200">{t(bitis ? tarih(bitis.toISOString()) : "—")}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-400">{t("Çerez")}</dt><dd className="text-slate-200">{t("İmzalı, httpOnly")}</dd></div>
                      </dl>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button type="button" onClick={baglantiyiTestEt} disabled={baglantiTest?.durum === "test"}
                          className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 transition-all hover:bg-slate-800 disabled:opacity-60">
                          {t(baglantiTest?.durum === "test" ? "Test ediliyor..." : "Bağlantıyı test et")}
                        </button>
                        <button type="button" onClick={cikis}
                          className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-400 transition-all hover:bg-red-500/20">
                          {t("Oturumu kapat")}
                        </button>
                      </div>
                      {baglantiTest && baglantiTest.durum !== "test" && (
                        <p role="status" className={`rounded-xl border p-3 text-xs ${
                          baglantiTest.durum === "basarili"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : "border-red-500/20 bg-red-500/10 text-red-400"
                        }`}>
                          {t(baglantiTest.mesaj)}
                        </p>
                      )}
                      {teshis && baglantiTest && baglantiTest.durum !== "test" && (
                        <dl className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/40 p-3 text-[11px]">
                          {([
                            ["Kayıt dosyası", teshis.dosya],
                            ["Okuma", teshis.okuma],
                            ["Yazma", teshis.yazma],
                            ["Kayıt sayısı", teshis.kayitSayisi],
                            ["Son kayıt", teshis.sonKayit ? tarih(String(teshis.sonKayit)) : "—"],
                          ] as const).map(([ad, deger]) => (
                            <div key={ad} className="flex justify-between gap-3">
                              <dt className="shrink-0 text-slate-500">{t(ad)}</dt>
                              <dd className="break-all text-right text-slate-300">{t(String(deger ?? "—"))}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>

                    {/* Yöneticinin kendi oturum geçmişi */}
                    <div className={`${kart} space-y-4`}>
                      <div>
                        <h2 className="text-base font-semibold text-white">{t("Panel Giriş / Çıkışlarım")}</h2>
                        <p className="mt-1 text-xs text-slate-400">{t("Bu tarayıcıdan yönetim paneline yapılan son 20 giriş ve çıkış.")}</p>
                      </div>
                      {gecmisSirali.length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-500">
                          {t("Henüz kayıt yok. Bir sonraki girişinden itibaren burada görünür.")}
                        </p>
                      ) : (
                        <ul className="divide-y divide-slate-800/60 text-xs">
                          {gecmisSirali.map((o, i) => {
                            const acik = i === 0 && !o.cikis && !o.kapanis && o.giris === girisZamani;
                            const bitisMs = o.cikis ? new Date(o.cikis).getTime() : acik ? simdi : NaN;
                            const sure = bitisMs - new Date(o.giris).getTime();
                            const durum = acik
                              ? { ad: "Açık", renk: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" }
                              : o.kapanis === "suresi-doldu"
                              ? { ad: "Süre doldu", renk: "border-amber-500/20 bg-amber-500/10 text-amber-400" }
                              : o.kapanis === "kapatilmadi" || !o.cikis
                              ? { ad: "Kapatılmadı", renk: "border-slate-600 bg-slate-800 text-slate-400" }
                              : { ad: "Çıkış yaptı", renk: "border-slate-500/20 bg-slate-500/10 text-slate-300" };
                            return (
                              <li key={`${o.giris}-${i}`} className="flex items-center justify-between gap-3 py-2.5">
                                <div className="min-w-0">
                                  <p className="text-slate-200">
                                    {t(tarih(o.giris))} <span className="text-slate-500">→</span>{" "}
                                    {t(acik ? "şimdi" : o.cikis ? tarih(o.cikis) : "—")}
                                  </p>
                                  <p className="mt-0.5 tabular-nums text-slate-500">
                                    {t(Number.isFinite(sure) ? `Süre: ${sureYaz(sure)}` : "Süre bilinmiyor")}
                                  </p>
                                </div>
                                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-medium ${durum.renk}`}>{t(durum.ad)}</span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    {/* Öneriler */}
                    <div className={`${kart} space-y-3`}>
                      <h2 className="text-base font-semibold text-white">{t("Güvenlik Önerileri")}</h2>
                      <ul className="space-y-2.5 text-xs leading-relaxed text-slate-400">
                        <li className="flex gap-2"><span className="text-indigo-400">•</span>{t("Varsayılan")}{" "}<code className="rounded bg-slate-800 px-1 text-slate-300">12345</code> {t("şifresini mutlaka değiştir.")}</li>
                        <li className="flex gap-2"><span className="text-indigo-400">•</span><code className="rounded bg-slate-800 px-1 text-slate-300">{t(".env.local")}</code> {t("içinde")}{" "}<code className="rounded bg-slate-800 px-1 text-slate-300">{t("ADMIN_OTURUM_ANAHTARI")}</code> {t("tanımla.")}</li>
                        <li className="flex gap-2"><span className="text-indigo-400">•</span>{t("Şifreyi kimseyle paylaşma; her yönetici için ayrı hesap tercih et.")}</li>
                        <li className="flex gap-2"><span className="text-indigo-400">•</span>{t("Giriş/çıkış kayıtlarını düzenli kontrol et, tanımadığın hareketleri araştır.")}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

        </div>
      </main>
    </div>
  );
}