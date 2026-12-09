// app/page.tsx
"use client";
import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import styles from "./page.module.css";
import RoketSahnesi from "./RoketSahnesi";

/* ----- Teknoloji şeridi ----- */
const teknolojiler = [
  "HTML", "CSS", "JavaScript", "React", "Next.js", "TypeScript",
  "Python", "Flutter", "Docker", "SQL", "Node.js", "Unity",
];
const serit = [...teknolojiler, ...teknolojiler];

/* ----- Popüler kurslar ----- */
const populer = [
  { slug: "wordpress-web-sitesi", baslik: "Sıfırdan WordPress ve E-Ticaret", kategori: "Web Geliştirme", egitmen: "Melis Erdem", saat: 15, ogrenci: "4.500", fiyat: "₺250" },
  { slug: "unity-oyun-gelistirme", baslik: "Unity ile 3D Oyun Geliştirme", kategori: "Oyun", egitmen: "Deniz Aksoy", saat: 45, ogrenci: "4.120", fiyat: "₺650" },
  { slug: "python-veri-analizi", baslik: "Python ile Veri Analizi ve Bilimi", kategori: "Veri Bilimi", egitmen: "Can Aydın", saat: 30, ogrenci: "3.400", fiyat: "₺450" },
  { slug: "sql-veritabanlari", baslik: "SQL ve İlişkisel Veritabanı Yönetimi", kategori: "Veritabanı", egitmen: "Büşra Şahin", saat: 18, ogrenci: "3.100", fiyat: "₺299" },
];

/* ----- Alanlar ----- */
const alanlar = [
  { ad: "Web Geliştirme", sayi: 7, renk: "#38bdf8" },
  { ad: "Programlama", sayi: 2, renk: "#a78bfa" },
  { ad: "Mobil Geliştirme", sayi: 2, renk: "#34d399" },
  { ad: "Tasarım", sayi: 2, renk: "#f472b6" },
  { ad: "DevOps", sayi: 2, renk: "#22d3ee" },
  { ad: "Veri Bilimi", sayi: 1, renk: "#f59e0b" },
  { ad: "Yapay Zeka", sayi: 1, renk: "#c084fc" },
  { ad: "Siber Güvenlik", sayi: 1, renk: "#f43f5e" },
  { ad: "Oyun", sayi: 1, renk: "#fb923c" },
  { ad: "Veritabanı", sayi: 1, renk: "#818cf8" },
];

/* ----- Öne çıkan eğitmenler ----- */
const egitmenler = [
  { isim: "Tarık Korkmaz", slug: "machine-learning", unvan: "AI Researcher", renk: "#c084fc", puan: "5.0", deneyim: 14, ogrenci: "1.850", bio: "Karmaşık modelleri sezgisel örneklerle açıklar." },
  { isim: "Zeynep Kaya", slug: "nextjs-full-stack", unvan: "Yazılım Mimarı", renk: "#38bdf8", puan: "4.9", deneyim: 12, ogrenci: "860", bio: "Büyük ürünlerin mimarisini adım adım, sade anlatır." },
  { isim: "Can Aydın", slug: "python-veri-analizi", unvan: "Data Scientist", renk: "#f59e0b", puan: "4.9", deneyim: 9, ogrenci: "3.400", bio: "Ham veriyi karar verdiren hikâyelere dönüştürür." },
];

function bas(ad: string) {
  return ad.split(" ").map((k) => k[0]).join("").slice(0, 2);
}

/* ----- Sıkça sorulan sorular ----- */
const sss = [
  {
    soru: "Kodix'e başlamak için deneyim gerekiyor mu?",
    cevap: "Hayır. Başlangıç seviyesindeki kurslar sıfırdan anlatılır. Her kursun seviyesini kurs kartında görebilirsin.",
  },
  {
    soru: "Kurslara ne kadar süre erişebilirim?",
    cevap: "Satın aldığın kurslara süre sınırı olmadan, kendi hızında erişebilirsin.",
  },
  {
    soru: "Kurs sonunda sertifika alabilir miyim?",
    cevap: "Evet, kursu tamamladığında katılım sertifikanı alabilirsin.",
  },
  {
    soru: "Hangi kursla başlamalıyım?",
    cevap: "Web geliştirmek istiyorsan HTML & CSS, genel programlama için Python, veri analizi için SQL iyi bir başlangıçtır. Öğrenme yollarımız sana rehberlik eder.",
  },
];

/* ----- Özellik şeridi ----- */
const ozellikler = [
  { ad: "Proje odaklı eğitimler", yol: "M8 5v14l11-7z" },
  { ad: "Alanında uzman eğitmenler", yol: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0" },
  { ad: "Kendi hızında öğren", yol: "M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" },
  { ad: "Gerçek dünya becerileri", yol: "M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" },
];

export default function AnaSayfa() {
  const t = useCeviri();
  const [acikSss, setAcikSss] = useState<number | null>(0);

  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara} aria-hidden="true" />
      <span className={styles.isik} aria-hidden="true" />

      <div className={styles.icerik}>
        {/* ===== Hero ===== */}
        <section className={styles.hero}>
          <div>
            <h1 className={styles.baslik}>
              {t("Kodix ile")}{" "}<span className={styles.vurguMetin}>{t("yazılım dünyasına")}</span> {t("adım at.")}
            </h1>
            <p className={styles.kisa}>
              {t("Merakını beceriye, fikirlerini gerçeğe dönüştür. Yazılım dünyasını uzman eğitmenlerle, kendi hızında keşfet.")}
            </p>
            <div className={styles.butonlar}>
              <Link href="/kurslar" className={styles.buton}>
                {t("Kursları keşfet")}
              </Link>
              <a href="#sss" className={styles.butonIkincil}>
                {t("Nereden başlamalıyım?")}
              </a>
            </div>
            <div className={styles.guven}>
              <div className={styles.avatarlar} aria-hidden="true">
                <span>{t("EY")}</span>
                <span>{t("ZK")}</span>
                <span>{t("BD")}</span>
                <span>{t("DA")}</span>
              </div>
              <div>
                <span className={styles.yildiz} aria-label={t("5 yıldız")}>★★★★★</span>
                <p>{t("Birlikte öğren, birlikte geliştir.")}</p>
              </div>
            </div>
          </div>

          <div className={styles.sahne}>
            <RoketSahnesi />
          </div>
        </section>

        {/* ===== Özellik şeridi ===== */}
        <section className={styles.ozellikler}>
          {ozellikler.map((o) => (
            <div key={o.ad} className={styles.ozellik}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={o.yol} />
              </svg>
              <span>{t(o.ad)}</span>
            </div>
          ))}
        </section>

        {/* ===== Teknoloji şeridi ===== */}
        <div className={styles.serit} aria-hidden="true">
          <div className={styles.seritIc}>
            {serit.map((oge, i) => (
              <span key={i} className={styles.chip}>
                {t(oge)}
              </span>
            ))}
          </div>
        </div>

        {/* ===== Alanlar ===== */}
        <section className={styles.bolum}>
          <h2 className={styles.bolumBaslik}>{t("Alanını keşfet")}</h2>
          <div className={styles.alanGrid}>
            {alanlar.map((a) => (
              <Link
                key={a.ad}
                href="/kurslar"
                className={styles.alan}
                style={{ "--renk": a.renk } as CSSProperties}
              >
                <span className={styles.alanNokta} aria-hidden="true" />
                <span className={styles.alanAd}>{t(a.ad)}</span>
                <span className={styles.alanSayi}>{t(a.sayi)} {t("kurs")}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ===== Popüler kurslar ===== */}
        <section className={styles.bolum}>
          <h2 className={styles.bolumBaslik}>{t("Popüler kurslar")}</h2>
          <div className={styles.kursGrid}>
            {populer.map((c) => (
              <Link key={c.slug} href={`/kurslar/${c.slug}`} className={styles.kursKart}>
                <span className={styles.etiket}>{t(c.kategori)}</span>
                <h3>{t(c.baslik)}</h3>
                <p className={styles.altBilgi}>
                  {t(c.egitmen)} {t("· 12 adım")}
                </p>
                <div className={styles.kartAlt}>
                  <span className={styles.altBilgi}>{t(c.ogrenci)} {t("öğrenci")}</span>
                  <span className={styles.fiyat}>{t(c.fiyat)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ===== Eğitmenler ===== */}
        <section className={styles.bolum}>
          <div className={styles.bolumBas}>
            <h2 className={styles.bolumBaslik}>{t("Öne çıkan eğitmenler")}</h2>
            <Link href="/egitmenler" className={styles.tumu}>
              {t("Tüm eğitmenler")}{" "}<span className={styles.ok} aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={styles.egitmenGrid}>
            {egitmenler.map((e) => (
              <Link
                key={e.isim}
                href={`/egitmenler/${e.slug}`}
                className={styles.egitmen}
                style={{ "--renk": e.renk } as CSSProperties}
              >
                <div className={styles.profil}>
                  <div className={styles.avatar}>{t(bas(e.isim))}</div>
                  <div>
                    <h3>{t(e.isim)}</h3>
                    <span className={styles.altBilgi}>{t(e.unvan)}</span>
                  </div>
                </div>
                <p className={styles.bio}>{t(e.bio)}</p>
                <div className={styles.istatistik}>
                  <div>
                    <strong>{t(e.puan)} ★</strong>
                    <span>{t("Puan")}</span>
                  </div>
                  <div>
                    <strong>{t(e.deneyim)} {t("yıl")}</strong>
                    <span>{t("Deneyim")}</span>
                  </div>
                  <div>
                    <strong>{t(e.ogrenci)}</strong>
                    <span>{t("Öğrenci")}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ===== SSS ===== */}
        <section id="sss" className={styles.sss}>
          <div>
            <h2 className={styles.bolumBaslik}>{t("Başlamadan önce")}</h2>
            <p className={styles.sssAlt}>{t("Merak ettiklerin için kısa cevaplar.")}</p>
          </div>
          <div className={styles.sssListe}>
            {sss.map((s, i) => {
              const acik = acikSss === i;
              return (
                <div key={s.soru} className={styles.soru}>
                  <button
                    type="button"
                    className={styles.soruBtn}
                    aria-expanded={acik}
                    onClick={() => setAcikSss(acik ? null : i)}
                  >
                    <span>{t(s.soru)}</span>
                    <span className={styles.arti} aria-hidden="true">{t(acik ? "−" : "+")}</span>
                  </button>
                  {acik && <p className={styles.cevap}>{t(s.cevap)}</p>}
                </div>
              );
            })}
          </div>
        </section>

        {/* ===== Son çağrı ===== */}
        <section className={styles.cta}>
          <div className={styles.ctaMetin}>
            <h2>{t("Fikrin hazır. Şimdi onu kodla.")}</h2>
            <p>{t("İlk satırdan ilk projene; uzman eğitmenlerle, kendi hızında.")}</p>
          </div>
          <Link href="/kurslar" className={styles.ctaButon}>
            {t("Yolculuğa başla")}
            <span className={styles.ok} aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </main>
  );
}