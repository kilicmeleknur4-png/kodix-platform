// app/sifre-yenile/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../giris/giris.module.css"; // Giriş sayfasının CSS modülünü ortak kullanabilirsin

const terimler = ["update()", "{ new_password }", "POST /api/reset", "crypto.hash", "200 OK"];

export default function SifreYenileSayfasi() {
  const t = useCeviri();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [yeniSifre, setYeniSifre] = useState("");
  const [sifreTekrar, setSifreTekrar] = useState("");
  const [sifreGorunsun, setSifreGorunsun] = useState(false);
  const [hata, setHata] = useState("");
  const [basarili, setBasarili] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHata("");

    if (!email.trim() || !yeniSifre.trim() || !sifreTekrar.trim()) {
      setHata("Lütfen tüm alanları doldurun.");
      return;
    }
    if (!email.includes("@")) {
      setHata("Geçerli bir e-posta adresi gir.");
      return;
    }
    if (yeniSifre.length < 6) {
      setHata("Yeni şifre en az 6 karakter olmalı.");
      return;
    }
    if (yeniSifre !== sifreTekrar) {
      setHata("Şifreler birbiriyle eşleşmiyor.");
      return;
    }

    // Şifre güncelleme işlemi başarılı simülasyonu
    setBasarili(true);
    setTimeout(() => {
      router.push("/giris");
    }, 2500);
  }

  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara}></div>
      <span className={`${styles.isik} ${styles.isik1}`}></span>
      <span className={`${styles.isik} ${styles.isik2}`}></span>


      <div className={styles.kart}>
        <div className={styles.ic}>
          <h1 className={styles.baslik}>{t("Şifre Yenile")}</h1>
          <p className={styles.alt}>{t("Yeni şifreni belirleyerek devam et.")}</p>

          {basarili ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <p style={{ color: "var(--tm-34d399-059669)", fontFamily: "Consolas, monospace", fontSize: "0.95rem", lineHeight: "1.6" }}>
                {t("> Şifren başarıyla güncellendi! Giriş sayfasına yönlendiriliyorsun...")}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form} noValidate>
              {hata && (
                <p className={styles.hata} role="alert">
                  <span>{t("error:")}</span> {t(hata)}
                </p>
              )}

              <label className={styles.alan}>
                <span className={styles.etiket}>{t("E-posta")}</span>
                <input
                  className={styles.input}
                  type="email"
                  placeholder={t("ornek@mail.com")}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className={styles.alan}>
                <span className={styles.etiket}>{t("Yeni Şifre")}</span>
                <div className={styles.sifreSatir}>
                  <input
                    className={styles.input}
                    type={sifreGorunsun ? "text" : "password"}
                    placeholder={t("Yeni şifren")}
                    autoComplete="new-password"
                    value={yeniSifre}
                    onChange={(e) => setYeniSifre(e.target.value)}
                  />
                  <button
                    type="button"
                    className={styles.gosterBtn}
                    onClick={() => setSifreGorunsun(!sifreGorunsun)}
                  >
                    {t(sifreGorunsun ? "gizle" : "göster")}
                  </button>
                </div>
              </label>

              <label className={styles.alan}>
                <span className={styles.etiket}>{t("Şifre Tekrar")}</span>
                <input
                  className={styles.input}
                  type={sifreGorunsun ? "text" : "password"}
                  placeholder={t("Şifreyi tekrar gir")}
                  autoComplete="new-password"
                  value={sifreTekrar}
                  onChange={(e) => setSifreTekrar(e.target.value)}
                />
              </label>

              <button type="submit" className={styles.buton}>
               {t("Şifreyi Güncelle")}
              </button>

              <p className={styles.altYazi}>
                <Link href="/giris" className={styles.link}>
                  {t("← Giriş sayfasına dön")}
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}