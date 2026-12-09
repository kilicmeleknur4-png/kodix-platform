// app/sepet/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./sepet.module.css";
import { aktifKullanici } from "../auth";

type SepetKurs = {
  slug?: string;
  id?: number | string;
  baslik?: string;
  title?: string;
  kategori?: string;
  category?: string;
  egitmen?: string;
  instructor?: string;
  fiyat?: string | number;
  price?: number;
  oldPrice?: number;
  image?: string;
};

type SatinAlinanKurs = {
  id: number | string;
  title: string;
  category: string;
  instructor: string;
  price: number;
  purchasedAt: string;
  progress: number;
};

type Odeme = {
  id: string;
  courseId: number | string;
  courseTitle: string;
  amount: number;
  date: string;
  status: "Başarılı" | "Bekliyor" | "İptal";
};

type KayitliKart = {
  id: string;
  kartSahibi: string;
  kartNumarasi: string;
  sonKullanma: string;
  eklenmeTarihi: string;
};

const KART_KEY = "kurslar:odemeyontemleri";

/* ----- Yardımcılar ----- */
function sepetAnahtari() {
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `kurslar:sepet:${email || "misafir"}`;
}

function fiyatSayiyaCevir(fiyat: string | number | undefined, varsayilan = 499) {
  if (typeof fiyat === "number") return fiyat;
  if (!fiyat) return varsayilan;
  const temiz = Number(fiyat.toString().replace(/[^\d]/g, ""));
  return isNaN(temiz) ? varsayilan : temiz;
}

function jsonOku<T>(anahtar: string, varsayilan: T): T {
  try {
    const ham = localStorage.getItem(anahtar);
    return ham ? (JSON.parse(ham) as T) : varsayilan;
  } catch {
    return varsayilan;
  }
}

const tl = (n: number) => `₺${n.toLocaleString("tr-TR")}`;

export default function SepetPage() {
  const t = useCeviri();
  const router = useRouter();

  const [kurslar, setKurslar] = useState<SepetKurs[]>([]);
  const [girisUyari, setGirisUyari] = useState(false);
  const [odemeAcik, setOdemeAcik] = useState(false);
  const [odemeBasarili, setOdemeBasarili] = useState(false);

  const [kartSahibi, setKartSahibi] = useState("");
  const [kartNumarasi, setKartNumarasi] = useState("");
  const [sonKullanma, setSonKullanma] = useState("");
  const [cvv, setCvv] = useState("");
  const [kartKaydet, setKartKaydet] = useState(false);

  const [hata, setHata] = useState("");
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);

  /* ----- Sepeti yükle ve değişiklikleri dinle ----- */
  useEffect(() => {
    function sepetiYukle() {
      const kayitli = jsonOku<unknown>(sepetAnahtari(), []);
      setKurslar(Array.isArray(kayitli) ? (kayitli as SepetKurs[]) : []);
    }

    sepetiYukle();
    window.addEventListener("sepet-degisti", sepetiYukle);
    window.addEventListener("auth-degisti", sepetiYukle);
    window.addEventListener("storage", sepetiYukle);

    return () => {
      window.removeEventListener("sepet-degisti", sepetiYukle);
      window.removeEventListener("auth-degisti", sepetiYukle);
      window.removeEventListener("storage", sepetiYukle);
    };
  }, []);

  /* ----- Tutarlar ----- */
  const toplam = kurslar.reduce((oge, k) => oge + fiyatSayiyaCevir(k.price || k.fiyat), 0);
  const araToplam = kurslar.reduce((oge, k) => {
    const fiyat = fiyatSayiyaCevir(k.price || k.fiyat);
    return oge + (k.oldPrice ?? fiyat + 150);
  }, 0);
  const indirim = Math.max(araToplam - toplam, 0);

  /* ----- Sepetten çıkar ----- */
  function kursSil(hedef: string | number | undefined) {
    if (hedef === undefined) return;
    const yeniSepet = kurslar.filter((k) => k.slug !== hedef && k.id !== hedef);
    setKurslar(yeniSepet);
    try {
      localStorage.setItem(sepetAnahtari(), JSON.stringify(yeniSepet));
      window.dispatchEvent(new Event("sepet-degisti"));
    } catch {
      console.log("Silme işlemi kaydedilemedi.");
    }
  }

  /* ----- Ödeme formunu aç ----- */
  function odemeyeGec() {
    setHata("");

    if (!aktifKullanici()) {
      setGirisUyari(true);
      return;
    }
    if (kurslar.length === 0) {
      setHata("Sepetinizde ödeme yapılacak kurs bulunmuyor.");
      return;
    }

    setOdemeAcik(true);
    setTimeout(() => {
      document.getElementById("odeme-formu")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }

  /* ----- Form alanları ----- */
  function kartNumarasiDegistir(deger: string) {
    const temiz = deger.replace(/\D/g, "").slice(0, 16);
    setKartNumarasi(temiz.replace(/(.{4})/g, "$1 ").trim());
  }

  function sonKullanmaDegistir(deger: string) {
    const temiz = deger.replace(/\D/g, "").slice(0, 4);
    setSonKullanma(temiz.length >= 3 ? `${temiz.slice(0, 2)}/${temiz.slice(2)}` : temiz);
  }

  /* ----- Ödemeyi tamamla ----- */
  function odemeyiTamamla() {
    setHata("");

    if (!aktifKullanici()) {
      setGirisUyari(true);
      return;
    }

    const temizKart = kartNumarasi.replace(/\s/g, "");

    if (!kartSahibi.trim()) return setHata("Kart üzerindeki ad soyadı girin.");
    if (temizKart.length !== 16) return setHata("Kart numarası 16 haneli olmalıdır.");
    if (sonKullanma.length !== 5) return setHata("Son kullanma tarihini AA/YY şeklinde girin.");
    if (cvv.length !== 3) return setHata("CVV 3 haneli olmalıdır.");

    setIslemYapiliyor(true);

    setTimeout(() => {
      try {
        const simdi = new Date().toISOString();

        // Kartı kaydet (sadece son 4 hane saklanır)
        if (kartKaydet) {
          const eskiKartlar = jsonOku<KayitliKart[]>(KART_KEY, []);
          const maskeli = `•••• •••• •••• ${temizKart.slice(-4)}`;
          if (!eskiKartlar.some((k) => k.kartNumarasi === maskeli)) {
            const yeniKart: KayitliKart = {
              id: Date.now().toString(),
              kartSahibi: kartSahibi.toLocaleUpperCase("tr-TR"),
              kartNumarasi: maskeli,
              sonKullanma,
              eklenmeTarihi: simdi,
            };
            localStorage.setItem(KART_KEY, JSON.stringify([...eskiKartlar, yeniKart]));
          }
        }

        // Satın alınan kurslar
        const eskiSatinAlinanlar = jsonOku<SatinAlinanKurs[]>("satinAlinanKurslar", []);
        const yeniSatinAlinanlar: SatinAlinanKurs[] = kurslar.map((k, i) => ({
          id: k.slug || k.id || i,
          title: k.baslik || k.title || "İsimsiz Kurs",
          category: k.kategori || k.category || "Genel",
          instructor: k.egitmen || k.instructor || "Eğitmen",
          price: fiyatSayiyaCevir(k.price || k.fiyat),
          purchasedAt: simdi,
          progress: 0,
        }));
        const birlesmis = [
          ...eskiSatinAlinanlar,
          ...yeniSatinAlinanlar.filter(
            (yeni) => !eskiSatinAlinanlar.some((eski) => String(eski.id) === String(yeni.id))
          ),
        ];
        localStorage.setItem("satinAlinanKurslar", JSON.stringify(birlesmis));

        // Ödeme geçmişi
        const eskiOdemeler = jsonOku<Odeme[]>("odemeGecmisi", []);
        const yeniOdemeler: Odeme[] = kurslar.map((k, i) => ({
          id: `${Date.now()}-${k.slug || k.id || i}`,
          courseId: k.slug || k.id || i,
          courseTitle: k.baslik || k.title || "Kurs",
          amount: fiyatSayiyaCevir(k.price || k.fiyat),
          date: simdi,
          status: "Başarılı",
        }));
        localStorage.setItem("odemeGecmisi", JSON.stringify([...eskiOdemeler, ...yeniOdemeler]));

        // Sepeti temizle
        localStorage.removeItem(sepetAnahtari());
        window.dispatchEvent(new Event("sepet-degisti"));
        window.dispatchEvent(new Event("odeme-guncellendi"));

        setKurslar([]);
        setOdemeAcik(false);
        setIslemYapiliyor(false);
        setOdemeBasarili(true);

        // Başarı mesajının görünmesi için sayfanın başına dön
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setHata("Ödeme işlemi sırasında bir hata oluştu.");
        setIslemYapiliyor(false);
      }
    }, 800);
  }

  return (
    <main className={styles.sayfa}>
      <div className={styles.arkaPlan} aria-hidden="true" />
      <div className={styles.isik1} aria-hidden="true" />
      <div className={styles.isik2} aria-hidden="true" />

      {/* ===== Giriş gerekli penceresi ===== */}
      {girisUyari && (
        <div className={styles.perde} onClick={() => setGirisUyari(false)}>
          <div
            className={styles.uyari}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="giris-baslik"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.uyariIkon} aria-hidden="true">🔒</div>
            <h2 id="giris-baslik">{t("Giriş gerekli")}</h2>
            <p>{t("Satın alma işlemi için önce giriş yapmalısın.")}</p>
            <div className={styles.uyariButonlar}>
              <button type="button" className={styles.butonAna} onClick={() => router.push("/giris")}>
                {t("Giriş yap")}
              </button>
              <button type="button" className={styles.butonIkincil} onClick={() => setGirisUyari(false)}>
                {t("Vazgeç")}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.container}>
        {/* ===== Başlık ===== */}
        <header className={styles.header}>
          <div>
            <h1>
              {t("Sepet")}<span>.</span>
            </h1>
            <p>{t("Seçtiğin kursları kontrol et ve satın alma işlemine geç.")}</p>
          </div>
          <Link href="/kurslar" className={styles.butonIkincil}>
            {t("← Kurslara dön")}
          </Link>
        </header>

        {odemeBasarili ? (
          /* ===== Ödeme başarılı ===== */
          <section className={styles.bilgiKutu}>
            <div className={styles.bilgiIkon} aria-hidden="true">🎉</div>
            <h2>{t("Ödemen başarıyla tamamlandı!")}</h2>
            <p>{t("Satın aldığın kurslar sipariş geçmişine eklendi.")}</p>
            <Link href="/hesabim?sekme=gecmis" className={styles.butonAna}>
              {t("Satın alma geçmişine git →")}
            </Link>
          </section>
        ) : kurslar.length === 0 ? (
          /* ===== Sepet boş ===== */
          <section className={styles.bilgiKutu}>
            <div className={styles.bilgiIkon} aria-hidden="true">🛒</div>
            <h2>{t("Sepetin boş")}</h2>
            <p>{t("Henüz sepetine herhangi bir kurs eklemedin.")}</p>
            <Link href="/kurslar" className={styles.butonAna}>
              {t("Kursları keşfet")}
            </Link>
          </section>
        ) : (
          <>
            <div className={styles.sayfaGrid}>
              {/* ===== Sepetteki kurslar ===== */}
              <section className={styles.sepetAlani}>
                <div className={styles.sepetBaslik}>
                  <h2>{t("Sepetindeki kurslar")}</h2>
                  <span>{t(kurslar.length)} {t("kurs")}</span>
                </div>

                <div className={styles.kursListesi}>
                  {kurslar.map((kurs, idx) => {
                    const baslik = kurs.baslik || kurs.title || "Kurs";
                    const kategori = kurs.kategori || kurs.category || "Web Geliştirme";
                    const egitmen = kurs.egitmen || kurs.instructor || "Eğitmen";
                    const fiyat = fiyatSayiyaCevir(kurs.price || kurs.fiyat);
                    const eskiFiyat = kurs.oldPrice ?? fiyat + 150;
                    const kisaltma = baslik
                      .split(" ")
                      .map((k) => k[0])
                      .join("")
                      .slice(0, 2)
                      .toLocaleUpperCase("tr-TR");
                    const anahtar = kurs.slug || kurs.id || idx;

                    return (
                      <article className={styles.kurs} key={anahtar}>
                        <div className={styles.kursGorsel} aria-hidden="true">
                          {t(kisaltma)}
                        </div>

                        <div className={styles.kursBilgi}>
                          <span className={styles.kategori}>{t(kategori)}</span>
                          <h3>{t(baslik)}</h3>
                          <p>{t(egitmen)}</p>
                        </div>

                        <div className={styles.kursFiyat}>
                          <span>{t(tl(eskiFiyat))}</span>
                          <strong>{t(tl(fiyat))}</strong>
                        </div>

                        <button
                          type="button"
                          className={styles.sil}
                          onClick={() => kursSil(anahtar)}
                          aria-label={t(`${baslik} kursunu sepetten çıkar`)}
                          title={t("Sepetten çıkar")}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                          </svg>
                        </button>
                      </article>
                    );
                  })}
                </div>

                <Link href="/kurslar" className={styles.devam}>
                  {t("← Alışverişe devam et")}
                </Link>
              </section>

              {/* ===== Sipariş özeti ===== */}
              <aside className={styles.ozet}>
                <h2>{t("Sipariş özeti")}</h2>

                <div className={styles.ozetSatir}>
                  <span>{t("Ara toplam")}</span>
                  <strong>{t(tl(araToplam))}</strong>
                </div>
                <div className={styles.ozetSatir}>
                  <span>{t("İndirim")}</span>
                  <strong className={styles.indirim}>-{t(tl(indirim))}</strong>
                </div>

                <div className={styles.toplam}>
                  <span>{t("Toplam")}</span>
                  <strong>{t(tl(toplam))}</strong>
                </div>

                <button type="button" className={`${styles.butonAna} ${styles.tamGenislik}`} onClick={odemeyeGec}>
                  {t("Ödemeye geç →")}
                </button>

                {hata && !odemeAcik && <p className={styles.hata}>{t(hata)}</p>}

                <div className={styles.guvenli}>
                  <span aria-hidden="true">🔒</span>
                  <div>
                    <strong>{t("Güvenli ödeme")}</strong>
                    <p>{t("Ödeme bilgilerin güvenli şekilde korunur.")}</p>
                  </div>
                </div>
              </aside>
            </div>

            {/* ===== Ödeme formu ===== */}
            {odemeAcik && (
              <section id="odeme-formu" className={styles.odemeFormu}>
                <div className={styles.odemeBaslik}>
                  <div>
                    <h2>{t("Ödeme bilgileri")}</h2>
                    <p>{t("Kart bilgilerini girerek satın alma işlemini tamamla.")}</p>
                  </div>
                  <button
                    type="button"
                    className={styles.kapat}
                    onClick={() => setOdemeAcik(false)}
                    aria-label={t("Ödeme formunu kapat")}
                  >
                    ×
                  </button>
                </div>

                {hata && <p className={styles.hata}>{t(hata)}</p>}

                <div className={styles.formGrid}>
                  <label className={styles.alan}>
                    <span>{t("Kart üzerindeki ad soyad")}</span>
                    <input
                      type="text"
                      autoComplete="cc-name"
                      placeholder={t("AD SOYAD")}
                      value={kartSahibi}
                      onChange={(e) => setKartSahibi(e.target.value)}
                    />
                  </label>

                  <label className={styles.alan}>
                    <span>{t("Kart numarası")}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="0000 0000 0000 0000"
                      value={kartNumarasi}
                      onChange={(e) => kartNumarasiDegistir(e.target.value)}
                    />
                  </label>

                  <label className={styles.alan}>
                    <span>{t("Son kullanma")}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder={t("AA/YY")}
                      value={sonKullanma}
                      onChange={(e) => sonKullanmaDegistir(e.target.value)}
                    />
                  </label>

                  <label className={styles.alan}>
                    <span>{t("CVV")}</span>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      maxLength={3}
                      placeholder="•••"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    />
                  </label>
                </div>

                <label className={styles.kaydet}>
                  <input
                    type="checkbox"
                    checked={kartKaydet}
                    onChange={(e) => setKartKaydet(e.target.checked)}
                  />
                  {t("Bu kartı hesabıma (Ödeme Yöntemleri) kaydet")}
                </label>

                <div className={styles.odemeAlt}>
                  <div>
                    <span>{t("Ödenecek toplam")}</span>
                    <strong>{t(tl(toplam))}</strong>
                  </div>
                  <button
                    type="button"
                    className={styles.butonAna}
                    onClick={odemeyiTamamla}
                    disabled={islemYapiliyor}
                  >
                    {t(islemYapiliyor ? "İşlem yapılıyor…" : "Ödemeyi tamamla →")}
                  </button>
                </div>

                <p className={styles.not}>
                  {t("Bu ekran demo ödeme sistemidir. Kartı kaydedersen yalnızca son 4 hanesi saklanır.")}
                </p>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}