// app/kayit/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { kayitOl, Rol } from "../auth";
import styles from "./kayit.module.css";

export default function KayitOlSayfasi() {
  const t = useCeviri();
  const router = useRouter();

  const [ad, setAd] = useState("");
  const [eposta, setEposta] = useState("");
  const [sifre, setSifre] = useState("");
  const [hesapTuru, setHesapTuru] = useState("kursiyer");

  const [hata, setHata] = useState("");
  const [basarili, setBasarili] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setHata("");
    setBasarili(false);

    // Temel kontroller
    if (!ad.trim() || !eposta.trim() || !sifre.trim()) {
      setHata("Lütfen tüm alanları doldurun.");
      return;
    }

    if (sifre.length < 8 || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(sifre) || !/\d/.test(sifre)) {
      setHata("Şifre en az 8 karakter olmalı, en az bir harf ve bir rakam içermelidir.");
      return;
    }

    // Formdaki hesap türünü auth sistemindeki role çevir
    const rol: Rol =
      hesapTuru === "egitmen"
        ? "egitmen"
        : "ogrenci";

    // Kullanıcıyı TEK kayıt sistemi üzerinden oluştur
    const sonuc = kayitOl(
      ad,
      eposta,
      sifre,
      rol
    );

    // Kayıt başarısızsa auth.ts'den gelen hata gösterilir
    if (sonuc) {
      setHata(sonuc);
      return;
    }

    // Kayıt başarılı
    setBasarili(true);

    // Giriş sayfasına gönder
    setTimeout(() => {
      router.push("/giris");
    }, 800);
  };

  return (
    <main className={styles.sayfa}>
      {/* Arka plan */}
      <div className={styles.izgara}></div>

      <span
        className={`${styles.isik} ${styles.isik1}`}
      ></span>

      <span
        className={`${styles.isik} ${styles.isik2}`}
      ></span>

     

      <div className={styles.icerik}>
        {/* Başlık */}
        <section className={styles.hero}>
          <h1 className={styles.baslik}>
            {t("Kayıt Ol")}
          </h1>

          <p className={styles.kisa}>
            {t("Kodix ekosistemine katıl, öğrenme yolculuğuna hemen bugün başla.")}
          </p>
        </section>

        {/* Form */}
        <section className={styles.kartContainer}>
          <div className={styles.terminalKutu}>
           

            <form
              onSubmit={handleSubmit}
              className={styles.form}
            >
              {/* Ad Soyad */}
              <div className={styles.inputGrup}>
                <label className={styles.label} htmlFor="kayit-ad">
                  <span className={styles.kodIsaret}>
                    {t("Ad Soyad")}
                  </span>
                </label>

                <input
                  id="kayit-ad"
                  type="text"
                  autoComplete="name"
                  placeholder={t("Ahmet Yılmaz")}
                  value={ad}
                  onChange={(e) =>
                    setAd(e.target.value)
                  }
                  required
                  className={styles.input}
                />
              </div>

              {/* E-posta */}
              <div className={styles.inputGrup}>
                <label className={styles.label} htmlFor="kayit-eposta">
                  <span className={styles.kodIsaret}>
                    {t("E-posta")}
                  </span>
                </label>

                <input
                  id="kayit-eposta"
                  type="email"
                  autoComplete="email"
                  placeholder={t("ornek@mail.com")}
                  value={eposta}
                  onChange={(e) =>
                    setEposta(e.target.value)
                  }
                  required
                  className={styles.input}
                />
              </div>

              {/* Şifre */}
              <div className={styles.inputGrup}>
                <label className={styles.label} htmlFor="kayit-sifre">
                  <span className={styles.kodIsaret}>
                    {t("Şifre")}
                  </span>
                </label>

                <input
                  id="kayit-sifre"
                  type="password"
                  autoComplete="new-password"
                  aria-describedby="kayit-sifre-kural"
                  placeholder={t("En az 8 karakter")}
                  value={sifre}
                  onChange={(e) =>
                    setSifre(e.target.value)
                  }
                  required
                  minLength={8}
                  className={styles.input}
                />
                <small id="kayit-sifre-kural" className={styles.kural}>
                  {t("En az 8 karakter; en az bir harf ve bir rakam.")}
                </small>
              </div>

              {/* Hesap türü */}
              <div className={styles.inputGrup}>
                <label className={styles.label} htmlFor="kayit-tur">
                  <span className={styles.kodIsaret}>
                    {t("Hesap Türü")}
                  </span>
                </label>

                <select
                  id="kayit-tur"
                  aria-label={t("Hesap Türü")}
                  value={hesapTuru}
                  onChange={(e) =>
                    setHesapTuru(e.target.value)
                  }
                  className={styles.select}
                >
                  <option value="kursiyer">
                    {t("Kursiyer")}
                  </option>
                </select>
              </div>

              {/* Hata */}
              {hata && (
                <div className={styles.formMesaj} role="alert">
                  {t(hata)}
                </div>
              )}

              {/* Başarılı */}
              {basarili && (
                <div className={styles.formMesaj} role="status">
                  {t("Hesabınız oluşturuldu. Giriş sayfasına yönlendiriliyorsunuz...")}
                </div>
              )}

              {/* Buton */}
              <button
                type="submit"
                className={styles.buton}
              >
                <span>{t("Hesabı Oluştur")}</span>
              </button>

              {/* Giriş */}
              <div className={styles.altLink}>
                <span>
                  {t("Zaten hesabın var mı?")}
                </span>{" "}

                <Link
                  href="/giris"
                  className={styles.link}
                >
                  {t("Giriş yap →")}
                </Link>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}