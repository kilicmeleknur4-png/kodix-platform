// DOSYA YOLU: app/giris/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./giris.module.css";
import { girisYap } from "../auth";

export default function GirisSayfasi() {
  const t = useCeviri();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [sifreGorunsun, setSifreGorunsun] = useState(false);
  const [beniHatirla, setBeniHatirla] = useState(false);
  const [hata, setHata] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setHata("");

    if (!email.trim() || !sifre.trim()) {
      setHata("Lütfen e-posta ve şifrenizi girin.");
      return;
    }

    if (!email.includes("@")) {
      setHata("Geçerli bir e-posta adresi gir.");
      return;
    }

    if (sifre.length < 6) {
      setHata("Şifre en az 6 karakter olmalı.");
      return;
    }

    try {
      const sonuc = girisYap(email, sifre);

      if (sonuc) {
        setHata(sonuc);
        return;
      }

      localStorage.setItem("beniHatirla", beniHatirla ? "true" : "false");

      router.push("/hesabim?sekme=profil");
    } catch (error) {
      console.error("Giriş hatası:", error);

      setHata("Giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.");
    }
  }

  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara}></div>

      <span className={`${styles.isik} ${styles.isik1}`}></span>

      <span className={`${styles.isik} ${styles.isik2}`}></span>

      <div className={styles.kart}>
        <div className={styles.ic}>
          <h1 className={styles.baslik}>{t("Giriş Yap")}</h1>

          <p className={styles.alt}>{t("Kodix hesabınla devam et.")}</p>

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
              <span className={styles.etiket}>{t("Şifre")}</span>

              <div className={styles.sifreSatir}>
                <input
                  className={styles.input}
                  type={sifreGorunsun ? "text" : "password"}
                  placeholder={t("Şifren")}
                  autoComplete="current-password"
                  value={sifre}
                  onChange={(e) => setSifre(e.target.value)}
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

            <div className={styles.secenekler}>
              <label className={styles.hatirla}>
                <input
                  type="checkbox"
                  checked={beniHatirla}
                  onChange={(e) => setBeniHatirla(e.target.checked)}
                />

                {t("Beni hatırla")}
              </label>

              <Link href="/sifre-yenile" className={styles.link}>
                {t("Şifremi unuttum?")}
              </Link>
            </div>

            <button type="submit" className={styles.buton}>
              {t("Giriş Yap")}
            </button>
          </form>

          <p className={styles.altYazi}>
            {t("Hesabın yok mu?")}{" "}
            <Link href="/kayit" className={styles.link}>
              {t("Kayıt ol")}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}