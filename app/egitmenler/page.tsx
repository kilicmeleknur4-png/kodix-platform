// app/egitmenler/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import styles from "./egitmenler.module.css";

type Egitmen = {
  isim: string;
  unvan: string;
  alan: string;
  deneyim: number;
  bio: string;
  teknolojiler: string[];
  kurs: string;
  slug: string;
  saat: number;
  ders: number;
  ogrenci: number;
  puan: number;
};

const alanRenk: Record<string, string> = {
  "Web Geliştirme": "#38bdf8",
  Programlama: "#a78bfa",
  "Mobil Geliştirme": "#34d399",
  "Veri Bilimi": "#f59e0b",
  "Siber Güvenlik": "#f43f5e",
  Tasarım: "#f472b6",
  DevOps: "#22d3ee",
  Oyun: "#fb923c",
  Veritabanı: "#818cf8",
  "Yapay Zeka": "#c084fc",
};

const egitmenler: Egitmen[] = [
  { isim: "Ahmet Yılmaz", unvan: "Frontend Geliştirici", alan: "Web Geliştirme", deneyim: 8, bio: "Ölçeklenebilir arayüzleri sade bileşenlere bölmeyi sever.", teknolojiler: ["React", "JavaScript", "CSS"], kurs: "Sıfırdan React", slug: "sifirdan-react", saat: 24, ders: 86, ogrenci: 1240, puan: 4.9 },
  { isim: "Zeynep Kaya", unvan: "Yazılım Mimarı", alan: "Web Geliştirme", deneyim: 12, bio: "Büyük ürünlerin mimarisini adım adım, sade anlatır.", teknolojiler: ["Next.js", "Node.js", "PostgreSQL"], kurs: "Next.js ile Full-Stack Geliştirme", slug: "nextjs-full-stack", saat: 38, ders: 124, ogrenci: 860, puan: 4.9 },
  { isim: "Mert Demir", unvan: "Kıdemli Yazılım Mühendisi", alan: "Programlama", deneyim: 10, bio: "Tip güvenli kod yazmanın hatayı baştan önlediğine inanır.", teknolojiler: ["TypeScript", "Node.js", "Jest"], kurs: "TypeScript Temelleri", slug: "typescript-temelleri", saat: 16, ders: 58, ogrenci: 2100, puan: 4.6 },
  { isim: "Elif Çelik", unvan: "Mobil Geliştirici", alan: "Mobil Geliştirme", deneyim: 7, bio: "Tek kod tabanıyla iki platforma uygulama çıkarır.", teknolojiler: ["Flutter", "Dart", "Firebase"], kurs: "Flutter ile Mobil Uygulama Geliştirme", slug: "flutter-mobil-uygulama", saat: 42, ders: 110, ogrenci: 1500, puan: 4.8 },
  { isim: "Can Aydın", unvan: "Data Scientist", alan: "Veri Bilimi", deneyim: 9, bio: "Ham veriyi karar verdiren hikâyelere dönüştürür.", teknolojiler: ["Python", "Pandas", "NumPy"], kurs: "Python ile Veri Analizi ve Bilimi", slug: "python-veri-analizi", saat: 30, ders: 92, ogrenci: 3400, puan: 4.9 },
  { isim: "Burak Koç", unvan: "Siber Güvenlik Uzmanı", alan: "Siber Güvenlik", deneyim: 11, bio: "Saldırganın gözüyle bakıp sistemleri sağlamlaştırır.", teknolojiler: ["Kali Linux", "Burp Suite", "Python"], kurs: "Siber Güvenlik ve Etik Hackleme", slug: "etik-hackleme", saat: 50, ders: 140, ogrenci: 980, puan: 4.6 },
  { isim: "Selin Arslan", unvan: "Product Designer", alan: "Tasarım", deneyim: 6, bio: "Kullanıcı sorununu çizime, çizimi çalışan arayüze çevirir.", teknolojiler: ["Figma", "UX Araştırma", "Prototip"], kurs: "UI/UX Web ve Arayüz Tasarımı", slug: "ui-ux-web-tasarim", saat: 20, ders: 65, ogrenci: 1920, puan: 4.5 },
  { isim: "Emre Yıldız", unvan: "Backend Developer", alan: "Web Geliştirme", deneyim: 9, bio: "Hızlı ve güvenli API tasarımı üzerine çalışır.", teknolojiler: ["Node.js", "Express", "MongoDB"], kurs: "Node.js ile Backend API Geliştirme", slug: "nodejs-api-gelistirme", saat: 28, ders: 74, ogrenci: 1150, puan: 4.8 },
  { isim: "Kerem Tunç", unvan: "Lead Frontend Engineer", alan: "Web Geliştirme", deneyim: 11, bio: "JavaScript'in köşe taşlarını gerçek projelerle öğretir.", teknolojiler: ["JavaScript", "ES2024", "Webpack"], kurs: "Modern ve İleri Seviye JavaScript", slug: "ileri-javascript", saat: 22, ders: 70, ogrenci: 2450, puan: 4.9 },
  { isim: "Hakan Öztürk", unvan: "Cloud Architect", alan: "DevOps", deneyim: 13, bio: "Uygulamaları konteynerlere koyup otomatik yayına alır.", teknolojiler: ["Docker", "Kubernetes", "CI/CD"], kurs: "Docker ve Kubernetes ile DevOps", slug: "docker-kubernetes", saat: 35, ders: 95, ogrenci: 740, puan: 4.9 },
  { isim: "Deniz Aksoy", unvan: "Game Developer", alan: "Oyun", deneyim: 8, bio: "Fikri birkaç haftada oynanabilir prototipe dönüştürür.", teknolojiler: ["Unity", "C#", "Blender"], kurs: "Unity ile 3D Oyun Geliştirme", slug: "unity-oyun-gelistirme", saat: 45, ders: 130, ogrenci: 4120, puan: 4.9 },
  { isim: "Büşra Şahin", unvan: "Database Administrator", alan: "Veritabanı", deneyim: 10, bio: "Yavaş sorguları hızlandırmak en sevdiği uğraştır.", teknolojiler: ["SQL", "PostgreSQL", "MySQL"], kurs: "SQL ve İlişkisel Veritabanı Yönetimi", slug: "sql-veritabanlari", saat: 18, ders: 50, ogrenci: 3100, puan: 4.5 },
  { isim: "Tarık Korkmaz", unvan: "AI Researcher", alan: "Yapay Zeka", deneyim: 14, bio: "Karmaşık modelleri sezgisel örneklerle açıklar.", teknolojiler: ["Python", "TensorFlow", "scikit-learn"], kurs: "Yapay Zeka ve Makine Öğrenmesi", slug: "machine-learning", saat: 60, ders: 160, ogrenci: 1850, puan: 5.0 },
  { isim: "Aslı Güneş", unvan: "UI Developer", alan: "Web Geliştirme", deneyim: 6, bio: "Yeniden kullanılabilir bileşen kütüphaneleri kurar.", teknolojiler: ["Vue.js", "Pinia", "Vite"], kurs: "Vue.js 3 ile Komponent Tabanlı Geliştirme", slug: "vuejs-giris", saat: 25, ders: 80, ogrenci: 920, puan: 4.6 },
  { isim: "Murat Yücel", unvan: "Software Consultant", alan: "Programlama", deneyim: 15, bio: "Nesne yönelimli tasarımı günlük örneklerle öğretir.", teknolojiler: ["C#", ".NET", "OOP"], kurs: "C# ile Nesne Yönelimli Programlama", slug: "c-sharp-programlama", saat: 32, ders: 90, ogrenci: 2800, puan: 4.8 },
  { isim: "Gizem Kurt", unvan: "UX Lead", alan: "Tasarım", deneyim: 9, bio: "Tasarım sistemlerini ekiplerin ortak diline çevirir.", teknolojiler: ["Figma", "Auto Layout", "Design System"], kurs: "Figma ile Profesyonel Arayüz Tasarımı", slug: "figma-masterclass", saat: 22, ders: 60, ogrenci: 1650, puan: 4.9 },
  { isim: "Serkan Çetin", unvan: "Principal Engineer", alan: "Web Geliştirme", deneyim: 16, bio: "Az kaynakla çok istek karşılayan servisler yazar.", teknolojiler: ["Go", "gRPC", "Redis"], kurs: "Go (Golang) ile Yüksek Performanslı Servisler", slug: "go-dilinde-backend", saat: 28, ders: 75, ogrenci: 610, puan: 4.9 },
  { isim: "Cemre Polat", unvan: "iOS Developer", alan: "Mobil Geliştirme", deneyim: 7, bio: "App Store'a çıkan ilk uygulamanı birlikte hazırlar.", teknolojiler: ["Swift", "SwiftUI", "Xcode"], kurs: "Swift ile iOS Mobil Uygulama", slug: "swift-ios-gelistirme", saat: 40, ders: 115, ogrenci: 1100, puan: 4.6 },
  { isim: "Oğuzhan Demir", unvan: "Cloud Engineer", alan: "DevOps", deneyim: 10, bio: "Bulut maliyetini ve güvenliğini birlikte yönetmeyi öğretir.", teknolojiler: ["AWS", "Terraform", "Linux"], kurs: "AWS Bulut Bilişim Uzmanlık Eğitimi", slug: "aws-bulut-bilisim", saat: 48, ders: 125, ogrenci: 890, puan: 4.9 },
  { isim: "Melis Erdem", unvan: "Webmaster", alan: "Web Geliştirme", deneyim: 8, bio: "Kod yazmadan da profesyonel site kurulabileceğini gösterir.", teknolojiler: ["WordPress", "WooCommerce", "SEO"], kurs: "Sıfırdan WordPress ve E-Ticaret", slug: "wordpress-web-sitesi", saat: 15, ders: 45, ogrenci: 4500, puan: 4.5 },
];

const siralamalar = [
  { id: "ogrenci", ad: "En çok öğrencisi olan" },
  { id: "puan", ad: "En yüksek puanlı" },
  { id: "deneyim", ad: "En deneyimli" },
  { id: "isim", ad: "İsme göre (A-Z)" },
] as const;

type Siralama = (typeof siralamalar)[number]["id"];

const alanlar = ["Tümü", ...Array.from(new Set(egitmenler.map((e) => e.alan)))];

function bas(ad: string) {
  return ad.split(" ").map((k) => k[0]).join("").slice(0, 2);
}

const sayi = (n: number) => n.toLocaleString("tr-TR");

/* Tüm kurslar aynı yapıda: 12 adım */
const ADIM_SAYISI = 12;

const toplamOgrenci = egitmenler.reduce((oge, e) => oge + e.ogrenci, 0);
const ortPuan = egitmenler.reduce((oge, e) => oge + e.puan, 0) / egitmenler.length;

export default function EgitmenlerSayfasi() {
  const t = useCeviri();
  const [alan, setAlan] = useState<string>("Tümü");
  const [siralama, setSiralama] = useState<Siralama>("ogrenci");

  const liste = useMemo(() => {
    const filtreli = alan === "Tümü" ? egitmenler : egitmenler.filter((e) => e.alan === alan);
    return [...filtreli].sort((a, b) =>
      siralama === "isim" ? a.isim.localeCompare(b.isim, "tr") : b[siralama] - a[siralama]
    );
  }, [alan, siralama]);

  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara} aria-hidden="true" />
      <span className={styles.isik} aria-hidden="true" />

      <div className={styles.icerik}>
        {/* ===== Üst kısım ===== */}
        <section className={styles.hero}>
          <h1 className={styles.baslik}>{t("Eğitmenlerimiz")}</h1>
          <p className={styles.kisa}>
            {t("Sektörde çalışan, bildiğini sahada kullanan uzmanlardan öğren. Her eğitmen kendi alanında gerçek projeler yürütüyor.")}
          </p>
        </section>

        {/* ===== Özet sayılar ===== */}
        <section className={styles.ozet}>
          <div className={styles.ozetKart}>
            <span className={styles.ozetSayi}>{t(egitmenler.length)}</span>
            <span className={styles.ozetEtiket}>{t("Eğitmen")}</span>
          </div>
          <div className={styles.ozetKart}>
            <span className={styles.ozetSayi}>{t(sayi(toplamOgrenci))}</span>
            <span className={styles.ozetEtiket}>{t("Toplam öğrenci")}</span>
          </div>
          <div className={styles.ozetKart}>
            <span className={styles.ozetSayi}>{t(ADIM_SAYISI)}</span>
            <span className={styles.ozetEtiket}>{t("Adımda tamamlanan kurslar")}</span>
          </div>
          <div className={styles.ozetKart}>
            <span className={styles.ozetSayi}>{t(ortPuan.toFixed(1))}</span>
            <span className={styles.ozetEtiket}>{t("Ortalama puan")}</span>
          </div>
        </section>

        {/* ===== Filtre + sıralama ===== */}
        <div className={styles.kontrol}>
          <div className={styles.filtreler} role="tablist" aria-label={t("Uzmanlık alanları")}>
            {alanlar.map((a) => (
              <button
                key={a}
                type="button"
                role="tab"
                aria-selected={alan === a}
                onClick={() => setAlan(a)}
                className={`${styles.filtre} ${alan === a ? styles.filtreAktif : ""}`}
              >
                {t(a)}
              </button>
            ))}
          </div>

          <label className={styles.sirala}>
            <span>{t("Sırala")}</span>
            <select value={siralama} onChange={(e) => setSiralama(e.target.value as Siralama)}>
              {siralamalar.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(s.ad)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className={styles.sonuc}>{t(liste.length)} {t("eğitmen listeleniyor")}</p>

        {/* ===== Eğitmen kartları ===== */}
        <div className={styles.grid}>
          {liste.map((e) => (
            <article
              key={e.slug}
              className={styles.kart}
              style={{ "--renk": alanRenk[e.alan] ?? "#38bdf8" } as CSSProperties}
            >
              <div className={styles.profil}>
                <div className={styles.avatar} aria-hidden="true">
                  {t(bas(e.isim))}
                </div>
                <div className={styles.kimlik}>
                  <h2 className={styles.isim}>{t(e.isim)}</h2>
                  <span className={styles.unvan}>{t(e.unvan)}</span>
                </div>
              </div>

              <span className={styles.alan}>
                <span className={styles.alanNokta} aria-hidden="true" />
                {t(e.alan)}
              </span>

              <p className={styles.bio}>{t(e.bio)}</p>

              <div className={styles.teknolojiler}>
                {e.teknolojiler.map((oge) => (
                  <span key={oge} className={styles.chip}>
                    {t(oge)}
                  </span>
                ))}
              </div>

              <div className={styles.istatistik}>
                <div>
                  <strong>{t(sayi(e.ogrenci))}</strong>
                  <span>{t("Öğrenci")}</span>
                </div>
                <div>
                  <strong>{t(e.deneyim)} {t("yıl")}</strong>
                  <span>{t("Deneyim")}</span>
                </div>
                <div>
                  <strong>{t(e.puan.toFixed(1))} ★</strong>
                  <span>{t("Puan")}</span>
                </div>
              </div>

              <div className={styles.kurs}>
                <div className={styles.kursBilgi}>
                  <span className={styles.kursEtiket}>{t("Verdiği kurs")}</span>
                  <span className={styles.kursAd}>{t(e.kurs)}</span>
                  <span className={styles.kursAlt}>{t(ADIM_SAYISI)} {t("adım")}</span>
                </div>
                <Link
                  href={`/egitmenler/${e.slug}`}
                  className={styles.buton}
                  aria-label={t(`${e.isim} profilini incele`)}
                >
                  {t("İncele")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}