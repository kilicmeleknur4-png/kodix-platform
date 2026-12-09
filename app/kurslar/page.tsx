"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./kurslar.module.css";
import { aktifKullanici } from "../auth";
import { yedekKurslar, kursNormalle, type Kurs } from "./veri";

type SepetKurs = {
  slug: string;
  baslik: string;
  kategori: string;
  egitmen: string;
  fiyat: string;
};

const FAV_KEY = "kurslar:favoriler:";
const SEPET_KEY = "kurslar:sepet:";
const FAV_FILTRE = "Favorilerim";

const ADIM_SAYISI = 12;
const GOREV_SAYISI = 12;

const kategoriler = [
  "Tüm Kurslar",
  FAV_FILTRE,
  "Web Geliştirme",
  "Programlama",
  "Yapay Zeka",
  "Mobil Geliştirme",
  "Veri Bilimi",
];

function bas(ad: string) {
  return ad.split(" ").map((k) => k[0]).join("").slice(0, 2);
}

function favAnahtari() {
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `${FAV_KEY}${email || "misafir"}`;
}

function sepetAnahtari() {
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `${SEPET_KEY}${email || "misafir"}`;
}

function favleriOku(): string[] {
  try {
    const raw = localStorage.getItem(favAnahtari());
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map(String);
  } catch {
    return [];
  }
}

function sepetiOku(): SepetKurs[] {
  try {
    const raw = localStorage.getItem(sepetAnahtari());
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map((item) => {
      if (typeof item === "string") {
        const bulunan = yedekKurslar.find((k) => k.slug === item);
        return bulunan
          ? { slug: bulunan.slug, baslik: bulunan.baslik, kategori: bulunan.kategori, egitmen: bulunan.egitmen, fiyat: bulunan.fiyat }
          : { slug: item, baslik: "Kurs", kategori: "Genel", egitmen: "Eğitmen", fiyat: "₺499" };
      }
      return item;
    });
  } catch {
    return [];
  }
}

export default function KurslarSayfasi() {
  const t = useCeviri();
  const [kurslar, setKurslar] = useState<Kurs[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [secilenKategori, setSecilenKategori] = useState<string>("Tüm Kurslar");
  const [favoriler, setFavoriler] = useState<string[]>([]);
  const [sepet, setSepet] = useState<SepetKurs[]>([]);

  useEffect(() => {
    let iptal = false;

    async function yukle() {
      try {
        const res = await fetch("/api/kurslar", { cache: "no-store" });
        const json = await res.json();
        const liste =
          json?.success && Array.isArray(json.data)
            ? (json.data as Record<string, unknown>[]).map(kursNormalle)
            : [];
        if (!iptal) setKurslar(liste.length > 0 ? liste : yedekKurslar);
      } catch {
        if (!iptal) setKurslar(yedekKurslar);
      } finally {
        if (!iptal) setYukleniyor(false);
      }
    }

    yukle();
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    function yenile() {
      setFavoriler(favleriOku());
      setSepet(sepetiOku());
    }

    yenile();

    window.addEventListener("auth-degisti", yenile);
    window.addEventListener("storage", yenile);

    return () => {
      window.removeEventListener("auth-degisti", yenile);
      window.removeEventListener("storage", yenile);
    };
  }, []);

  function favoriDegistir(slug: string) {
    const sonraki = favoriler.includes(slug)
      ? favoriler.filter((s) => s !== slug)
      : [...favoriler, slug];

    try {
      localStorage.setItem(favAnahtari(), JSON.stringify(sonraki));
    } catch {
      return;
    }

    setFavoriler(sonraki);
  }

  const [girisUyarisi, setGirisUyarisi] = useState(false);

  function sepeteEkleCikar(kurs: Kurs) {
    if (!aktifKullanici()) {
      setGirisUyarisi(true);
      return;
    }
    const sepetteVar = sepet.some((s) => s.slug === kurs.slug);
    const sonraki = sepetteVar
      ? sepet.filter((s) => s.slug !== kurs.slug)
      : [
          ...sepet,
          {
            slug: kurs.slug,
            baslik: kurs.baslik,
            kategori: kurs.kategori,
            egitmen: kurs.egitmen,
            fiyat: kurs.fiyat,
          },
        ];

    try {
      localStorage.setItem(sepetAnahtari(), JSON.stringify(sonraki));
      window.dispatchEvent(new Event("sepet-degisti"));
    } catch {
      return;
    }

    setSepet(sonraki);
  }

  const filtrelenmisKurslar =
    secilenKategori === "Tüm Kurslar"
      ? kurslar
      : secilenKategori === FAV_FILTRE
      ? kurslar.filter((k) => favoriler.includes(k.slug))
      : kurslar.filter((k) => k.kategori === secilenKategori);

  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara}></div>
      <span className={`${styles.isik} ${styles.isik1}`}></span>
      <span className={`${styles.isik} ${styles.isik2}`}></span>

      <div className={styles.icerik}>
        <section className={styles.hero}>
          <p className={styles.ustYazi}>{t("Oku. Uygula. Geliştir.")}</p>
          <h1 className={styles.baslik}>{t("Bir sonraki adımın burada.")}</h1>
          <p className={styles.kisa}>
            {t("Kısa bilgileri oku, görevleri çöz; yaparak öğren.")}
          </p>
        </section>

        {girisUyarisi && (
          <div className={styles.girisUyarisi} role="alert">
            <span>{t("Kursu sepete eklemek için önce giriş yapmalısın.")}</span>
            <span className={styles.girisUyarisiLinkler}>
              <Link href="/giris">{t("Giriş Yap")}</Link>
              <Link href="/kayit">{t("Kayıt Ol")}</Link>
              <button type="button" onClick={() => setGirisUyarisi(false)} aria-label={t("Kapat")}>
                ×
              </button>
            </span>
          </div>
        )}

        <div className={styles.filtreler} role="tablist" aria-label={t("Kurs kategorileri")}>
          {kategoriler.map((kat) => {
            const aktif = secilenKategori === kat;
            return (
              <button
                key={kat}
                role="tab"
                aria-selected={aktif}
                onClick={() => setSecilenKategori(kat)}
                className={`${styles.filtre} ${aktif ? styles.filtreAktif : ""}`}
              >
                <span>{t(kat === FAV_FILTRE ? "♥ Favorilerim" : kat)}</span>
                {kat === "Tüm Kurslar" && (
                  <span className={styles.sayac}>{t(kurslar.length)}</span>
                )}
                {kat === FAV_FILTRE && (
                  <span className={styles.sayac}>{t(favoriler.length)}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className={styles.liste}>
          {yukleniyor && <p className={styles.bos}>{t("Kurslar yükleniyor...")}</p>}

          {!yukleniyor && filtrelenmisKurslar.length === 0 && (
            <p className={styles.bos}>
              {t(secilenKategori === FAV_FILTRE
                ? "Henüz favori kursun yok. Kartlardaki kalp simgesine tıklayarak ekleyebilirsin."
                : "Bu kategoride henüz kurs yok.")}
            </p>
          )}

          {filtrelenmisKurslar.map((k) => {
            const favori = favoriler.includes(k.slug);
            const sepette = sepet.some((s) => s.slug === k.slug);

            return (
              <article key={k.slug} className={styles.kart}>
                <div className={styles.kartBas}>
                  <div></div>
                  <span className={styles.seviye} title={t(k.seviyeAd)}>
                    <span className={styles.seviyeAd}>{t(k.seviyeAd)}</span>
                    <span className={styles.seviyeCubuk}>
                      {[1, 2, 3].map((n) => (
                        <b key={n} className={n <= k.seviye ? styles.dolu : ""}></b>
                      ))}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => favoriDegistir(k.slug)}
                    aria-pressed={favori}
                    aria-label={
                      t(favori
                        ? `${k.baslik} kursunu favorilerden çıkar`
                        : `${k.baslik} kursunu favorilere ekle`)
                    }
                    title={t(favori ? "Favorilerden çıkar" : "Favorilere ekle")}
                    className={`${styles.favBtn} ${favori ? styles.favAktif : ""}`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill={favori ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
                    </svg>
                  </button>
                </div>

                <div className={styles.kartIc}>
                  <div className={styles.sol}>
                    <span className={styles.kategori}>{t(k.kategori)}</span>
                    <h2 className={styles.kursBaslik}>{t(k.baslik)}</h2>
                  </div>

                  <div className={styles.egitmen}>
                    <div className={styles.avatar}>{t(bas(k.egitmen))}</div>
                    <div>
                      <div className={styles.egitmenAd}>{t(k.egitmen)}</div>
                      <div className={styles.unvan}>{t(k.unvan)}</div>
                    </div>
                  </div>

                  <div className={styles.bilgi}>
                    <div>
                      <strong>{t(ADIM_SAYISI)}</strong>
                      <span>{t("Ders Adımı")}</span>
                    </div>
                    <div>
                      <strong>{t(GOREV_SAYISI)}</strong>
                      <span>{t("Görev")}</span>
                    </div>
                    <div>
                      <strong>{t(k.ogrenci)}</strong>
                      <span>{t("Öğrenci")}</span>
                    </div>
                  </div>

                  <div className={styles.sag}>
                    <span className={styles.fiyat}>{t(k.fiyat)}</span>
                    <div className={styles.butonlar}>
                      <Link href={`/kurslar/${k.slug}`} className={styles.buton}>
                        {t("Kursa Git")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => sepeteEkleCikar(k)}
                        className={`${styles.sepetBtn} ${sepette ? styles.sepetAktif : ""}`}
                      >
                        {t(sepette ? "Sepette ✓" : "Sepete Ekle")}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}