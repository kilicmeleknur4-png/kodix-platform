// DOSYA YOLU: app/hakkimizda/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import styles from "./hakkimizda.module.css";

const teknolojiler = [
  "HTML", "CSS", "JavaScript", "React", "Next.js",
  "Python", "Git", "SQL", "Node.js", "API",
];
const serit = [...teknolojiler, ...teknolojiler];

const kodSatirlari = [1, 2, 3, 4, 5, 6, 7];

export default function HakkimizdaSayfasi() {
  const t = useCeviri();
  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara}></div>
      <span className={`${styles.isik} ${styles.isik1}`}></span>
      <span className={`${styles.isik} ${styles.isik2}`}></span>

      <div className={styles.icerik}>
        <section className={styles.hero}>
          <div>
            <h1 className={styles.baslik}>{t("Hakkımızda")}</h1>
           
            <p className={styles.kisa}>
              {t("Kod yazmayı, tasarlamayı ve üretmeyi herkes için erişilebilir kılıyoruz.")}
            </p>
          </div>

          <div className={styles.laptop} aria-hidden="true">
            <div className={styles.ekran}>
             
              <div className={styles.kodlar}>
                {kodSatirlari.map((n) => (
                  <div key={n}></div>
                ))}
              </div>
              <div className={styles.imlecKutu}></div>
            </div>
            <div className={styles.taban}></div>
          </div>
        </section>

        <section className={styles.terminal}>
          <div className={styles.terminalIc}>
            <div className={`${styles.komut} ${styles.s1}`}> {t("Kimiz?")}</div>
            <p className={`${styles.metin} ${styles.s2}`}>
              {t("Kodix, yazılım ve teknoloji öğrenmek isteyenlerle bilgisini paylaşmak isteyen eğitmenleri buluşturan bir online eğitim platformudur. Amacımız, herkesin kendi hızında, kendi alanında yeni beceriler kazanabileceği erişilebilir bir öğrenme ortamı sunmaktır.")}
            </p>
            <div className={`${styles.komut} ${styles.s3}`}>{t("Nasıl ilerliyoruz?")}</div>
            <p className={`${styles.metin} ${styles.s4}`}>
              {t("Eğitmenlerimiz kendi kurslarını oluşturur, öğrenciler diledikleri kursa kayıt olur ve öğrendiklerini gerçek beceriye dönüştürür.")}
            </p>
          </div>
        </section>

        {/* Misyon ve Vizyon */}
        <section className={styles.mvAlani}>
          <div className={styles.mvKart}>
            <div className={styles.mvEtiket}>{t("Misyonumuz")}</div>
            <h3 className={styles.mvBaslik}>{t("Herkes İçin Nitelikli Yazılım Eğitimi")}</h3>
            <p className={styles.mvMetin}>
              {t("Coğrafi veya maddi engelleri ortadan kaldırarak, en güncel teknolojileri anlaşılır, uygulamalı ve herkesin erişebileceği kalitede sunmak; bireylerin kariyerlerinde öncü adımlar atmalarını sağlamak.")}
            </p>
          </div>

          <div className={styles.mvKart}>
            <div className={styles.mvEtiket}>{t("Vizyonumuz")}</div>
            <h3 className={styles.mvBaslik}>{t("Geleceğin Teknoloji Liderlerini Yetiştirmek")}</h3>
            <p className={styles.mvMetin}>
              {t("Türkiye'nin ve dünyanın en güvenilir, yenilikçi ve dinamik öğrenme ekosistemi olmak; sadece teorik bilgi veren değil, üreten, geliştiren ve sektöre yön veren nesiller yetişmesine öncülük etmek.")}
            </p>
          </div>
        </section>

        <div className={styles.serit} aria-hidden="true">
          <div className={styles.seritIc}>
            {serit.map((oge, i) => (
              <span key={i} className={styles.chip}>
                {t(oge)}
              </span>
            ))}
          </div>
        </div>

        <section className={styles.sayilar}>
          <div className={styles.sayiKart}>
            <span className={styles.sayi}>100+</span>
            <span className={styles.sayiEtiket}>{t("Kurs")}</span>
          </div>
          <div className={styles.sayiKart}>
            <span className={styles.sayi}>50+</span>
            <span className={styles.sayiEtiket}>{t("Eğitmen")}</span>
          </div>
          <div className={styles.sayiKart}>
            <span className={styles.sayi}>5000+</span>
            <span className={styles.sayiEtiket}>{t("Öğrenci")}</span>
          </div>
        </section>

        <h2 className={styles.baslikKucuk}>{t("Nasıl Çalışır?")}</h2>
        <section className={styles.adimlar}>
          <div className={styles.adim}>
            <span className={styles.adimIkon}>💻</span>
            <h3>{t("Kursunu Seç")}</h3>
            <p>{t("İlgini çeken konuyu kurslar arasından bul.")}</p>
          </div>
          <div className={styles.adim}>
            <span className={styles.adimIkon}>⚙️</span>
            <h3>{t("Kodla ve Dene")}</h3>
            <p>{t("Kendi hızında ilerle, öğrendiğini hemen uygula.")}</p>
          </div>
          <div className={styles.adim}>
            <span className={styles.adimIkon}>🚀</span>
            <h3>{t("Projeni Yayınla")}</h3>
            <p>{t("Öğrendiklerini gerçek projelere dönüştür.")}</p>
          </div>
        </section>

        <div className={styles.butonAlani}>
          <Link href="/kurslar" className={styles.buton}>
           {t("Kurslara Göz At")}
          </Link>
        </div>
      </div>
    </main>
  );
}