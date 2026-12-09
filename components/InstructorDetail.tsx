// components/InstructorDetail.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { aktifKullanici } from "@/app/auth";
import styles from "./instructor-detail.module.css";

/* ===================== Tipler ===================== */

export type Instructor = {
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

type Yorum = {
  id: string;
  ad: string;
  email?: string;
  puan: number;
  metin: string;
  tarih: string;
  ornek?: boolean;
};

type Siralama = "yeni" | "puan";

/* ===================== Yardımcılar ===================== */

function bas(ad: string) {
  return ad
    .split(" ")
    .filter(Boolean)
    .map((k) => k[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function sayiFormatla(n: number) {
  return n.toLocaleString("tr-TR");
}

function tarihFormatla(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function hash(metin: string) {
  let h = 0;
  for (let i = 0; i < metin.length; i++) h = (h * 31 + metin.charCodeAt(i)) >>> 0;
  return h;
}

function yorumAnahtari(slug: string) {
  return `egitmen:yorumlar:${slug}`;
}

/* ----- Örnek yorumlar -----
   Sayfa boş görünmesin diye her eğitmene 3 örnek yorum üretilir.
   Gerçek kullanıcı yorumları geldiğinde bu bölümü kaldırabilirsin
   (ORNEK_YORUM_GOSTER = false). */
const ORNEK_YORUM_GOSTER = true;

const ornekIsimler = ["Elif T.", "Burak S.", "Ayşe K.", "Mehmet D.", "Selin Y.", "Oğuz A.", "Derya M.", "Kaan B."];

const ornekMetinler: ((kurs: string) => string)[] = [
  (k) => `${k} kursu beklentimin üstündeydi. Konular sade ve adım adım anlatılıyor, hiç kopmadan ilerledim.`,
  (k) => `Anlatım çok net ve örnekler gerçek projelerden. ${k} bittikten sonra kendi projemi tek başıma tamamladım.`,
  () => `Pratik görevler öğrenmeyi gerçekten kalıcı yapıyor. Her adımda ne yaptığımı ve neden yaptığımı anladım.`,
  () => `Temposu benim için ideal. Birkaç bölüm biraz hızlı geldi ama tekrar edince yerine oturdu.`,
  (k) => `Daha önce anlamakta zorlandığım konuları ${k} ile kavradım. Başlangıç yapacak herkese tavsiye ederim.`,
  () => `Eğitmenin sektör deneyimi anlatımın her yerinde hissediliyor. Kitaplarda olmayan pratik ipuçları çok işime yaradı.`,
];

function ornekYorumlarUret(e: Instructor): Yorum[] {
  if (!ORNEK_YORUM_GOSTER) return [];
  const h = hash(e.slug);
  const taban = Date.UTC(2026, 9, 28); // sabit tarih: sunucu ve tarayıcıda aynı sonuç
  return [0, 1, 2].map((i) => ({
    id: `ornek-${e.slug}-${i}`,
    ad: ornekIsimler[(h + i * 3) % ornekIsimler.length],
    puan: i === 2 && e.puan < 4.8 ? 4 : 5,
    metin: ornekMetinler[(h + i * 2) % ornekMetinler.length](e.kurs),
    tarih: new Date(taban - (5 + i * 17 + ((h >> (i * 3)) % 9)) * 86400000).toISOString(),
    ornek: true,
  }));
}

/* ===================== Küçük bileşenler ===================== */

function Yildizlar({ puan, boyut = 16 }: { puan: number; boyut?: number }) {
  const t = useCeviri();
  const dolu = Math.round(puan);
  return (
    <span className={styles.yildizlar} role="img" aria-label={t(`5 üzerinden ${puan} puan`)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width={boyut}
          height={boyut}
          viewBox="0 0 24 24"
          className={i <= dolu ? styles.yildizDolu : styles.yildizBos}
          aria-hidden="true"
        >
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.5 6.6-.8z" />
        </svg>
      ))}
    </span>
  );
}

function Ikon({ yol }: { yol: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={yol} />
    </svg>
  );
}

const IKON = {
  yildiz: "M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.5 6.6-.8z",
  kisi: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0",
  zaman: "M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  kitap: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5zM8 6h8M8 10h8",
  oynat: "M8 5v14l11-7z",
  kod: "M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14",
};

/* ===================== Ana bileşen ===================== */

export default function InstructorDetail({ instructor: e }: { instructor: Instructor }) {
  const t = useCeviri();
  const [kullanici, setKullanici] = useState<ReturnType<typeof aktifKullanici> | null>(null);
  const [kullaniciYorumlari, setKullaniciYorumlari] = useState<Yorum[]>([]);
  const [siralama, setSiralama] = useState<Siralama>("yeni");
  const [gosterilen, setGosterilen] = useState(4);

  // Form
  const [puan, setPuan] = useState(0);
  const [uzerinde, setUzerinde] = useState(0);
  const [metin, setMetin] = useState("");
  const [hata, setHata] = useState("");
  const [basarili, setBasarili] = useState(false);

  const ornekler = useMemo(() => ornekYorumlarUret(e), [e]);

  // Kullanıcı ve kayıtlı yorumları yükle
  useEffect(() => {
    function yukle() {
      setKullanici(aktifKullanici() ?? null);
      try {
        const veri = JSON.parse(localStorage.getItem(yorumAnahtari(e.slug)) || "[]");
        setKullaniciYorumlari(Array.isArray(veri) ? veri : []);
      } catch {
        setKullaniciYorumlari([]);
      }
    }
    yukle();
    window.addEventListener("auth-degisti", yukle);
    window.addEventListener("storage", yukle);
    return () => {
      window.removeEventListener("auth-degisti", yukle);
      window.removeEventListener("storage", yukle);
    };
  }, [e.slug]);

  const tumYorumlar = useMemo(() => {
    const liste = [...kullaniciYorumlari, ...ornekler];
    return liste.sort((a, b) =>
      siralama === "puan"
        ? b.puan - a.puan || +new Date(b.tarih) - +new Date(a.tarih)
        : +new Date(b.tarih) - +new Date(a.tarih)
    );
  }, [kullaniciYorumlari, ornekler, siralama]);

  const dagilim = useMemo(() => {
    const sayilar = [5, 4, 3, 2, 1].map((p) => tumYorumlar.filter((y) => y.puan === p).length);
    const toplam = tumYorumlar.length || 1;
    return [5, 4, 3, 2, 1].map((p, i) => ({ puan: p, sayi: sayilar[i], oran: (sayilar[i] / toplam) * 100 }));
  }, [tumYorumlar]);

  const kullaniciEmail = kullanici?.email?.trim().toLowerCase();
  const kullaniciAdi =
    (kullanici?.ad && kullanici.ad !== "Kullanıcı" ? kullanici.ad : kullanici?.email?.split("@")[0]) || "Kursiyer";

  function kaydet(liste: Yorum[]) {
    setKullaniciYorumlari(liste);
    try {
      localStorage.setItem(yorumAnahtari(e.slug), JSON.stringify(liste));
    } catch {
      /* depolama hatası yoksayılır */
    }
  }

  function gonder(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setHata("");
    setBasarili(false);

    if (!kullanici) {
      setHata("Yorum yapmak için giriş yapmalısın.");
      return;
    }
    if (puan === 0) {
      setHata("Lütfen 1 ile 5 arasında bir puan seç.");
      return;
    }
    if (metin.trim().length < 10) {
      setHata("Yorumun en az 10 karakter olmalı.");
      return;
    }

    const yeni: Yorum = {
      id: `${Date.now()}`,
      ad: kullaniciAdi,
      email: kullaniciEmail,
      puan,
      metin: metin.trim(),
      tarih: new Date().toISOString(),
    };
    kaydet([yeni, ...kullaniciYorumlari]);
    setPuan(0);
    setMetin("");
    setSiralama("yeni");
    setBasarili(true);
  }

  function sil(id: string) {
    kaydet(kullaniciYorumlari.filter((y) => y.id !== id));
  }

  const hakkinda = `${e.isim}, ${e.deneyim} yıldır ${e.alan.toLocaleLowerCase("tr-TR")} alanında ${e.unvan} olarak çalışıyor. ${e.bio} Kodix'teki "${e.kurs}" kursunda bu deneyimi kısa teori anlatımları ve uygulamalı görevlerle aktarıyor.`;

  const etiketPuan = uzerinde || puan;
  const puanMetni = ["", "Hiç beğenmedim", "Beklentimin altında", "Fena değil", "Çok iyi", "Mükemmel"][etiketPuan];

  return (
    <main className={styles.sayfa}>
      <div className={styles.icerik}>
        <Link href="/egitmenler" className={styles.geri}>
          <span aria-hidden="true">←</span>
          {t("Tüm eğitmenler")}
        </Link>

        {/* ===== Hero ===== */}
        <section className={styles.hero}>
          <div className={styles.heroSol}>
            <div className={styles.avatarKap}>
              <div className={styles.avatar}>{t(bas(e.isim))}</div>
              <span className={styles.dogrulandi} title={t("Doğrulanmış eğitmen")} aria-label={t("Doğrulanmış eğitmen")}>
                ✓
              </span>
            </div>

            <div className={styles.kimlik}>
              <div className={styles.etiketler}>
                <span className={styles.alanEtiket}>{t(e.alan)}</span>
                <span className={styles.notrEtiket}>{t(e.deneyim)} {t("yıl deneyim")}</span>
              </div>
              <h1>{t(e.isim)}</h1>
              <p className={styles.unvan}>{t(e.unvan)}</p>
              <p className={styles.bio}>{t(e.bio)}</p>

              <div className={styles.butonlar}>
                <Link href={`/kurslar/${e.slug}`} className={styles.anaButon}>
                  {t("Kursuna göz at")}
                  <span aria-hidden="true">→</span>
                </Link>
                <a href="#yorumlar" className={styles.ikinciButon}>
                  {t("Yorumları oku (")}{t(tumYorumlar.length)})
                </a>
              </div>
            </div>
          </div>

          <div className={styles.puanKart}>
            <span className={styles.puanBuyuk}>{t(e.puan.toFixed(1))}</span>
            <Yildizlar puan={e.puan} boyut={18} />
            <span className={styles.puanAlt}>{t(tumYorumlar.length)} {t("değerlendirme")}</span>
          </div>
        </section>

        {/* ===== İstatistikler ===== */}
        <section className={styles.istatistikler}>
          {[
            { ikon: IKON.yildiz, deger: e.puan.toFixed(1), etiket: "Eğitmen puanı" },
            { ikon: IKON.kisi, deger: sayiFormatla(e.ogrenci), etiket: "Öğrenci" },
            { ikon: IKON.zaman, deger: `${e.deneyim} yıl`, etiket: "Sektör deneyimi" },
            { ikon: IKON.kitap, deger: sayiFormatla(e.ders), etiket: "Ders" },
          ].map((s) => (
            <div key={s.etiket} className={styles.istatistik}>
              <span className={styles.istatistikIkon}>
                <Ikon yol={s.ikon} />
              </span>
              <div>
                <strong>{t(s.deger)}</strong>
                <span>{t(s.etiket)}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ===== İçerik ===== */}
        <section className={styles.grid}>
          <div className={styles.solKolon}>
            <article className={styles.kart}>
              <span className={styles.ustBaslik}>{t("HAKKINDA")}</span>
              <h2>{t(e.isim.split(" ")[0])} {t("kimdir?")}</h2>
              <p className={styles.paragraf}>{t(hakkinda)}</p>

              <h3 className={styles.altBaslik}>{t("Uzmanlık alanları")}</h3>
              <div className={styles.teknolojiler}>
                {e.teknolojiler.map((oge) => (
                  <span key={oge} className={styles.teknoloji}>
                    {t(oge)}
                  </span>
                ))}
              </div>
            </article>

            <article className={styles.kart}>
              <span className={styles.ustBaslik}>{t("KURSU")}</span>
              <Link href={`/kurslar/${e.slug}`} className={styles.kursKart}>
                <div className={styles.kursKapak} aria-hidden="true">
                  <Ikon yol={IKON.kod} />
                </div>
                <div className={styles.kursBilgi}>
                  <span className={styles.kursKategori}>{t(e.alan)}</span>
                  <h3>{t(e.kurs)}</h3>
                  <div className={styles.kursMeta}>
                    <span>
                      <Ikon yol={IKON.zaman} /> {t(e.saat)} {t("saat")}
                    </span>
                    <span>
                      <Ikon yol={IKON.oynat} /> {t(e.ders)} {t("ders")}
                    </span>
                    <span>
                      <Ikon yol={IKON.kisi} /> {t(sayiFormatla(e.ogrenci))} {t("öğrenci")}
                    </span>
                  </div>
                </div>
                <span className={styles.kursOk} aria-hidden="true">→</span>
              </Link>
            </article>
          </div>

          <aside className={styles.yanPanel}>
            <div className={styles.kart}>
              <span className={styles.ustBaslik}>{t("KISA BİLGİ")}</span>
              <dl className={styles.bilgiListe}>
                <div>
                  <dt>{t("Unvan")}</dt>
                  <dd>{t(e.unvan)}</dd>
                </div>
                <div>
                  <dt>{t("Alan")}</dt>
                  <dd>{t(e.alan)}</dd>
                </div>
                <div>
                  <dt>{t("Deneyim")}</dt>
                  <dd>{t(e.deneyim)} {t("yıl")}</dd>
                </div>
                <div>
                  <dt>{t("Toplam içerik")}</dt>
                  <dd>{t(e.saat)} {t("saat")}</dd>
                </div>
              </dl>
              <Link href={`/kurslar/${e.slug}`} className={`${styles.anaButon} ${styles.tamGenislik}`}>
                {t("Kursa başla")}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </aside>
        </section>

        {/* ===== Yorumlar ===== */}
        <section id="yorumlar" className={styles.yorumlar}>
          <div className={styles.yorumBas}>
            <div>
              <span className={styles.ustBaslik}>{t("ÖĞRENCİ YORUMLARI")}</span>
              <h2>{t("Öğrenciler ne diyor?")}</h2>
            </div>
            <label className={styles.siralama}>
              <span>{t("Sırala")}</span>
              <select value={siralama} onChange={(ev) => setSiralama(ev.target.value as Siralama)}>
                <option value="yeni">{t("En yeni")}</option>
                <option value="puan">{t("En yüksek puan")}</option>
              </select>
            </label>
          </div>

          <div className={styles.yorumGrid}>
            {/* Özet + form */}
            <div className={styles.yorumSol}>
              <div className={styles.kart}>
                <div className={styles.ozet}>
                  <div className={styles.ozetPuan}>
                    <strong>{t(e.puan.toFixed(1))}</strong>
                    <Yildizlar puan={e.puan} />
                    <span>{t(tumYorumlar.length)} {t("değerlendirme")}</span>
                  </div>
                  <div className={styles.dagilim}>
                    {dagilim.map((d) => (
                      <div key={d.puan} className={styles.dagilimSatir}>
                        <span>{t(d.puan)}</span>
                        <div className={styles.dagilimCubuk}>
                          <span style={{ width: `${d.oran}%` }} />
                        </div>
                        <span className={styles.dagilimSayi}>{t(d.sayi)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <form className={styles.kart} onSubmit={gonder} noValidate>
                <h3 className={styles.formBaslik}>{t("Deneyimini paylaş")}</h3>

                {kullanici ? (
                  <>
                    <div className={styles.puanSec} onMouseLeave={() => setUzerinde(0)}>
                      <div role="radiogroup" aria-label={t("Puanın")}>
                        {[1, 2, 3, 4, 5].map((i) => (
                          <button
                            key={i}
                            type="button"
                            role="radio"
                            aria-checked={puan === i}
                            aria-label={t(`${i} yıldız`)}
                            className={`${styles.puanBtn} ${i <= (uzerinde || puan) ? styles.puanAktif : ""}`}
                            onMouseEnter={() => setUzerinde(i)}
                            onClick={() => setPuan(i)}
                          >
                            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                              <path d={IKON.yildiz} />
                            </svg>
                          </button>
                        ))}
                      </div>
                      <span className={styles.puanMetni}>{t(puanMetni || "Puan seç")}</span>
                    </div>

                    <label className={styles.metinAlan}>
                      <span className={styles.gizli}>{t("Yorumun")}</span>
                      <textarea
                        value={metin}
                        onChange={(ev) => setMetin(ev.target.value.slice(0, 500))}
                        placeholder={t(`${e.isim.split(" ")[0]} ile öğrenme deneyimin nasıldı?`)}
                        rows={4}
                      />
                      <span className={styles.sayac}>{t(metin.length)}/500</span>
                    </label>

                    {hata && <p className={styles.formHata} role="alert">{t(hata)}</p>}
                    {basarili && <p className={styles.formBasari} role="status">{t("Teşekkürler! Yorumun yayınlandı.")}</p>}

                    <button type="submit" className={`${styles.anaButon} ${styles.tamGenislik}`}>
                      {t("Yorumu gönder")}
                    </button>
                    <p className={styles.formNot}>{t(kullaniciAdi)} {t("olarak yorum yapıyorsun.")}</p>
                  </>
                ) : (
                  <div className={styles.girisGerekli}>
                    <p>{t("Yorum yapmak için hesabına giriş yap.")}</p>
                    <Link href="/giris" className={`${styles.anaButon} ${styles.tamGenislik}`}>
                      {t("Giriş yap")}
                    </Link>
                  </div>
                )}
              </form>
            </div>

            {/* Liste */}
            <div className={styles.yorumListe}>
              {tumYorumlar.length === 0 ? (
                <div className={styles.bosYorum}>
                  <p>{t("Henüz yorum yok. İlk yorumu sen yap!")}</p>
                </div>
              ) : (
                <>
                  {tumYorumlar.slice(0, gosterilen).map((y) => {
                    const benim = !y.ornek && !!kullaniciEmail && y.email === kullaniciEmail;
                    return (
                      <article key={y.id} className={styles.yorum}>
                        <div className={styles.yorumUst}>
                          <div className={styles.yorumAvatar}>{t(bas(y.ad))}</div>
                          <div className={styles.yorumKim}>
                            <strong>
                              {t(y.ad)}
                              {benim && <span className={styles.senEtiket}>{t("Sen")}</span>}
                            </strong>
                            <span>{t(tarihFormatla(y.tarih))}</span>
                          </div>
                          <Yildizlar puan={y.puan} boyut={14} />
                        </div>
                        <p className={styles.yorumMetin}>{t(y.metin)}</p>
                        {benim && (
                          <button type="button" className={styles.silBtn} onClick={() => sil(y.id)}>
                            {t("Yorumu sil")}
                          </button>
                        )}
                      </article>
                    );
                  })}

                  {gosterilen < tumYorumlar.length && (
                    <button
                      type="button"
                      className={`${styles.ikinciButon} ${styles.tamGenislik}`}
                      onClick={() => setGosterilen((n) => n + 4)}
                    >
                      {t("Daha fazla yorum göster (")}{t(tumYorumlar.length - gosterilen)})
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}