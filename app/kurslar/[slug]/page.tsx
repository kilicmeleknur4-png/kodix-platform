// DOSYA YOLU: app/kurslar/[slug]/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { aktifKullanici } from "../../auth";
import { kursDetaylari, cevapDogruMu, type AdimTuru, type DersAdimi } from "../kursIcerik";
import React from 'react';
import SertifikaModal from "../../SertifikaModal";
import { adimGonder, ilerlemeGetir, sertifikaAl, type SunucuSertifikasi } from "@/app/lib/sertifikaIstemci";

// PDF'lerin public klasöründeki gerçek yeri: public/notlar/20_kurs_pdf_notlari
const PDF_KLASOR = "/notlar/20_kurs_pdf_notlari";

const kursPdfMap: Record<string, string> = {
  "sifirdan-react": `${PDF_KLASOR}/sifirdan-react.pdf`,
  "nextjs-full-stack": `${PDF_KLASOR}/nextjs-full-stack.pdf`,
  "typescript-temelleri": `${PDF_KLASOR}/typescript-temelleri.pdf`,
  "flutter-mobil-uygulama": `${PDF_KLASOR}/flutter-mobil-uygulama.pdf`,
  "python-veri-analizi": `${PDF_KLASOR}/python-veri-analizi.pdf`,
  "etik-hackleme": `${PDF_KLASOR}/etik-hackleme.pdf`,
  "ui-ux-web-tasarim": `${PDF_KLASOR}/ui-ux-web-tasarim.pdf`,
  "nodejs-api-gelistirme": `${PDF_KLASOR}/nodejs-api-gelistirme.pdf`,
  "ileri-javascript": `${PDF_KLASOR}/ileri-javascript.pdf`,
  "docker-kubernetes": `${PDF_KLASOR}/docker-kubernetes.pdf`,
  "unity-oyun-gelistirme": `${PDF_KLASOR}/unity-oyun-gelistirme.pdf`,
  "sql-veritabanlari": `${PDF_KLASOR}/sql-veritabanlari.pdf`,
  "machine-learning": `${PDF_KLASOR}/machine-learning.pdf`,
  "vuejs-giris": `${PDF_KLASOR}/vuejs-giris.pdf`,
  "c-sharp-programlama": `${PDF_KLASOR}/c-sharp-programlama.pdf`,
  "figma-masterclass": `${PDF_KLASOR}/figma-masterclass.pdf`,
  "go-dilinde-backend": `${PDF_KLASOR}/go-dilinde-backend.pdf`,
  "swift-ios-gelistirme": `${PDF_KLASOR}/swift-ios-gelistirme.pdf`,
  "aws-bulut-bilisim": `${PDF_KLASOR}/aws-bulut-bilisim.pdf`,
  "wordpress-web-sitesi": `${PDF_KLASOR}/wordpress-web-sitesi.pdf`,
};



const turEtiket: Record<AdimTuru, string> = {
  teori: "Teori",
  kod: "Kodlama",
  proje: "Proje",
};

const turIkon: Record<AdimTuru, string> = {
  teori: "✎",
  kod: "</>",
  proje: "◆",
};

type Kontrol = "dogru" | "eksik" | null;

/* ================================================================== */
/*  GÖREV ÖN KOŞULLARI: PDF okuma onayı + seviye testi                  */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/*  AYARLAR                                                            */
/* ------------------------------------------------------------------ */

type SeviyeAyar = {
  soruSayisi: number; // testte sorulacak soru sayısı
  gecmeYuzdesi: number; // geçmek için gereken en düşük puan (%)
  minOkumaSn: number; // PDF açıldıktan sonra onay kutusunun açılması için beklenecek süre
};

// Kursun seviyesine göre test zorluğu
const SEVIYE_AYARLARI: Record<string, SeviyeAyar> = {
  Başlangıç: { soruSayisi: 5, gecmeYuzdesi: 60, minOkumaSn: 60 },
  Orta: { soruSayisi: 8, gecmeYuzdesi: 70, minOkumaSn: 90 },
  İleri: { soruSayisi: 10, gecmeYuzdesi: 80, minOkumaSn: 120 },
};

const VARSAYILAN_AYAR = SEVIYE_AYARLARI["Orta"];

const seviyeAyariBul = (seviye: string) =>
  SEVIYE_AYARLARI[seviye] ?? VARSAYILAN_AYAR;

type SeviyeSorusu = {
  soru: string;
  secenekler: string[];
  dogru: number; // doğru seçeneğin indeksi (0'dan başlar)
};

/*
 * PDF'lerden elle yazılmış sorular.
 * Bir kurs için buraya soru eklenirse test bu sorulardan çekilir;
 * eklenmezse sorular kursun müfredatındaki "teori" metinlerinden otomatik üretilir.
 *
 * Örnek:
 * "sifirdan-react": [
 *   {
 *     soru: "React'te bir bileşene hafıza kazandıran hook hangisidir?",
 *     secenekler: ["useEffect", "useState", "useRef", "useMemo"],
 *     dogru: 1,
 *   },
 * ],
 */
const OZEL_SEVIYE_SORULARI: Record<string, SeviyeSorusu[]> = {};

/* ------------------------------------------------------------------ */
/*  SORU ÜRETİMİ                                                       */
/* ------------------------------------------------------------------ */

type KaynakAdim = { id: number; baslik: string; teori: string };

function karistir<T>(dizi: T[]): T[] {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}

const ozet = (teori: string) => teori.split("\n\n")[0].trim();

function secenekleriKaristir(soru: SeviyeSorusu): SeviyeSorusu {
  const sirali = karistir(soru.secenekler.map((metin, i) => ({ metin, i })));
  return {
    soru: soru.soru,
    secenekler: sirali.map((x) => x.metin),
    dogru: sirali.findIndex((x) => x.i === soru.dogru),
  };
}

function seviyeSorulariUret(
  slug: string,
  adimlar: KaynakAdim[],
  adet: number
): SeviyeSorusu[] {
  const ozel = OZEL_SEVIYE_SORULARI[slug];
  if (ozel && ozel.length > 0) {
    return karistir(ozel).slice(0, adet).map(secenekleriKaristir);
  }

  const havuz = adimlar.filter((x) => x.teori.trim().length > 0);
  if (havuz.length < 2) return [];

  return karistir(havuz)
    .slice(0, adet)
    .map((adim, sira) => {
      const secenekler = karistir([
        adim,
        ...karistir(havuz.filter((x) => x.id !== adim.id)).slice(0, 3),
      ]);
      const dogru = secenekler.findIndex((x) => x.id === adim.id);

      // Sorular iki tipte, sırayla:
      // 1) Açıklama verilir, hangi konuya ait olduğu sorulur.
      // 2) Konu verilir, onu doğru anlatan açıklama sorulur.
      return sira % 2 === 0
        ? {
            soru: `Aşağıdaki açıklama hangi konuya aittir?\n“${ozet(adim.teori)}”`,
            secenekler: secenekler.map((x) => x.baslik),
            dogru,
          }
        : {
            soru: `“${adim.baslik}” konusunu doğru anlatan ifade hangisidir?`,
            secenekler: secenekler.map((x) => ozet(x.teori)),
            dogru,
          };
    });
}

/* ------------------------------------------------------------------ */
/*  DURUM (localStorage)                                               */
/* ------------------------------------------------------------------ */

type PdfOnayKaydi = { tarih: string };
type TestKaydi = {
  gecti: boolean;
  puan: number;
  tarih: string;
  deneme: number;
};

function oku<T>(anahtar: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(anahtar) || "null") as T | null;
  } catch {
    return null;
  }
}

function yaz(anahtar: string, deger: unknown) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch {
    /* localStorage hatası yoksayılır */
  }
}

/**
 * Görevlere erişim için ön koşulların (PDF onayı + seviye testi) durumunu tutar.
 * eskiIlerlemeVar: bu özellik eklenmeden önce görev tamamlamış öğrenciler kilitlenmesin diye.
 */
function useKursOnKosul(
  slug: string,
  email: string,
  pdfVar: boolean,
  eskiIlerlemeVar: boolean
) {
  const anahtar = useCallback(
    (tur: string) => `kurslar:${tur}:${email}:${slug}`,
    [email, slug]
  );

  const [pdfOnay, setPdfOnay] = useState<PdfOnayKaydi | null>(null);
  const [pdfAcilis, setPdfAcilis] = useState<number | null>(null);
  const [test, setTest] = useState<TestKaydi | null>(null);

  useEffect(() => {
    setPdfOnay(oku<PdfOnayKaydi>(anahtar("pdfOnay")));
    setPdfAcilis(oku<number>(anahtar("pdfAcilis")));
    setTest(oku<TestKaydi>(anahtar("seviyeTesti")));
  }, [anahtar]);

  const pdfAcildi = () => {
    if (pdfAcilis) return; // süre ilk açılıştan itibaren sayılır
    const simdi = Date.now();
    setPdfAcilis(simdi);
    yaz(anahtar("pdfAcilis"), simdi);
  };

  const pdfOnayla = () => {
    const kayit = { tarih: new Date().toISOString() };
    setPdfOnay(kayit);
    yaz(anahtar("pdfOnay"), kayit);
  };

  const testKaydet = (gecti: boolean, puan: number) => {
    const kayit: TestKaydi = {
      gecti,
      puan,
      tarih: new Date().toISOString(),
      deneme: (test?.deneme ?? 0) + 1,
    };
    setTest(kayit);
    yaz(anahtar("seviyeTesti"), kayit);
  };

  const pdfTamam = !pdfVar || !!pdfOnay || eskiIlerlemeVar;
  const testTamam = !!test?.gecti || eskiIlerlemeVar;

  return {
    pdfOnay,
    pdfAcilis,
    test,
    pdfTamam,
    testTamam,
    erisimAcik: pdfTamam && testTamam,
    pdfAcildi,
    pdfOnayla,
    testKaydet,
  };
}

type KursOnKosulDurumu = ReturnType<typeof useKursOnKosul>;

/* ------------------------------------------------------------------ */
/*  BİLEŞEN                                                            */
/* ------------------------------------------------------------------ */

type Props = {
  slug: string;
  seviye: string;
  pdfUrl?: string;
  adimlar: KaynakAdim[];
  durum: KursOnKosulDurumu;
  onTestGecti?: (puan: number) => void;
};

const tarihYaz = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

function KursOnKosul({
  slug,
  seviye,
  pdfUrl,
  adimlar,
  durum,
  onTestGecti,
}: Props) {
  const t = useCeviri();
  const ayar = seviyeAyariBul(seviye);

  /* --- 1. adım: PDF okuma süresi --- */
  const [simdi, setSimdi] = useState(() => Date.now());
  const [kabul, setKabul] = useState(false);

  const kalanSn = durum.pdfAcilis
    ? Math.max(0, ayar.minOkumaSn - Math.floor((simdi - durum.pdfAcilis) / 1000))
    : ayar.minOkumaSn;

  useEffect(() => {
    if (!durum.pdfAcilis || durum.pdfOnay || kalanSn === 0) return;
    const zamanlayici = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(zamanlayici);
  }, [durum.pdfAcilis, durum.pdfOnay, kalanSn]);

  const sureDoldu = !!durum.pdfAcilis && kalanSn === 0;
  const dakikaSaniye = `${Math.floor(kalanSn / 60)}:${String(kalanSn % 60).padStart(2, "0")}`;

  /* --- 2. adım: seviye testi --- */
  const [sorular, setSorular] = useState<SeviyeSorusu[] | null>(null);
  const [secimler, setSecimler] = useState<Record<number, number>>({});
  const [sonuc, setSonuc] = useState<{ dogru: number; puan: number; gecti: boolean } | null>(null);

  const soruAdedi = useMemo(
    () => Math.min(ayar.soruSayisi, (OZEL_SEVIYE_SORULARI[slug]?.length || adimlar.length)),
    [ayar.soruSayisi, slug, adimlar.length]
  );

  const testeBasla = () => {
    setSorular(seviyeSorulariUret(slug, adimlar, ayar.soruSayisi));
    setSecimler({});
    setSonuc(null);
  };

  const hepsiCevaplandi =
    !!sorular && sorular.length > 0 && sorular.every((_, i) => i in secimler);

  const testiBitir = () => {
    if (!sorular || !hepsiCevaplandi) return;
    const dogru = sorular.filter((s, i) => secimler[i] === s.dogru).length;
    const puan = Math.round((dogru / sorular.length) * 100);
    const gecti = puan >= ayar.gecmeYuzdesi;
    setSonuc({ dogru, puan, gecti });
    durum.testKaydet(gecti, puan);
    if (gecti) onTestGecti?.(puan);
  };

  const pdfAdimDurumu = durum.pdfTamam ? "tamam" : "aktif";
  const testAdimDurumu = !durum.pdfTamam ? "kilitli" : durum.testTamam ? "tamam" : "aktif";

  return (
    <section className="onKosul">
      <div className="ust">
        <span className="ustEtiket">{t("BAŞLAMADAN ÖNCE")}</span>
        <h2>{t("Görevlere erişim için 2 adım")}</h2>
        <p>
          {t(
            "Görevler, kursun PDF ders notlarına dayanır. Önce notları okuyup onaylaman, ardından kursun seviyesine göre hazırlanan kısa testi geçmen gerekiyor."
          )}
        </p>
      </div>

      <div className="adimlar">
        {/* ============ 1. ADIM: PDF ============ */}
        <div className={`adim ${pdfAdimDurumu}`}>
          <div className="adimBas">
            <span className="no">{durum.pdfTamam ? "✓" : "1"}</span>
            <div>
              <strong>{t("Ders notlarını oku ve onayla")}</strong>
              <small>
                {t(
                  !pdfUrl
                    ? "Bu kurs için PDF ders notu yok, bu adım atlandı."
                    : durum.pdfOnay
                    ? `Onaylandı · ${tarihYaz(durum.pdfOnay.tarih)}`
                    : `PDF'i açtıktan sonra en az ${Math.round(ayar.minOkumaSn / 60 * 10) / 10} dk okuma süresi gerekir.`
                )}
              </small>
            </div>
          </div>

          {pdfUrl && !durum.pdfTamam && (
            <div className="adimIcerik">
              <div className="pdfButonlar">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btnAna"
                  onClick={durum.pdfAcildi}
                >
                  {t("PDF'i Aç")}
                </a>
                <a href={pdfUrl} download className="btnIkinci" onClick={durum.pdfAcildi}>
                  {t("İndir")}
                </a>
                {durum.pdfAcilis && !sureDoldu && (
                  <span className="sayac">
                    {t("Kalan okuma süresi:")} <b>{dakikaSaniye}</b>
                  </span>
                )}
              </div>

              <label className={`sozlesme ${!sureDoldu ? "pasif" : ""}`}>
                <input
                  type="checkbox"
                  checked={kabul}
                  disabled={!sureDoldu}
                  onChange={(e) => setKabul(e.target.checked)}
                />
                <span>
                  {t(
                    "Kursun PDF ders notlarını okudum. Görevlerin bu notlara dayandığını, seviye testinin bu notlardan sorulacağını ve görevlere testi geçtikten sonra erişebileceğimi kabul ediyorum."
                  )}
                </span>
              </label>

              <button
                type="button"
                className="btnAna"
                disabled={!kabul || !sureDoldu}
                onClick={durum.pdfOnayla}
              >
                {t("Okudum, Onaylıyorum")}
              </button>

              {!durum.pdfAcilis && (
                <p className="not">{t("Onay kutusu, PDF'i açtıktan ve okuma süresi dolduktan sonra aktif olur.")}</p>
              )}
            </div>
          )}
        </div>

        {/* ============ 2. ADIM: SEVİYE TESTİ ============ */}
        <div className={`adim ${testAdimDurumu}`}>
          <div className="adimBas">
            <span className="no">{testAdimDurumu === "tamam" ? "✓" : testAdimDurumu === "kilitli" ? "🔒" : "2"}</span>
            <div>
              <strong>
                {t("Seviye testi")} · {t(seviye)}
              </strong>
              <small>
                {t(
                  testAdimDurumu === "kilitli"
                    ? "Ders notlarını onayladıktan sonra açılır."
                    : `${soruAdedi} soru · Geçme notu %${ayar.gecmeYuzdesi}${
                        durum.test && !durum.test.gecti
                          ? ` · Son deneme: %${durum.test.puan}`
                          : ""
                      }`
                )}
              </small>
            </div>
          </div>

          {testAdimDurumu === "aktif" && (
            <div className="adimIcerik">
              {!sorular && (
                <button type="button" className="btnAna" onClick={testeBasla}>
                  {t(durum.test ? "Testi Yeniden Başlat" : "Teste Başla")}
                </button>
              )}

              {sorular && sorular.length === 0 && (
                <p className="not">{t("Bu kurs için test sorusu üretilemedi. Lütfen eğitmenle iletişime geç.")}</p>
              )}

              {sorular && sorular.length > 0 && !sonuc && (
                <div className="test">
                  {sorular.map((s, i) => (
                    <div className="soru" key={i} role="radiogroup" aria-labelledby={`soru-baslik-${i}`}>
                      <div className="soruBaslik" id={`soru-baslik-${i}`}>
                        <span className="soruNo">{i + 1}</span>
                        <span className="soruMetin">{t(s.soru)}</span>
                      </div>
                      {s.secenekler.map((secenek, j) => (
                        <label
                          key={j}
                          className={`secenek ${secimler[i] === j ? "secili" : ""}`}
                        >
                          <input
                            type="radio"
                            name={`soru-${i}`}
                            checked={secimler[i] === j}
                            onChange={() => setSecimler({ ...secimler, [i]: j })}
                          />
                          <span>{t(secenek)}</span>
                        </label>
                      ))}
                    </div>
                  ))}

                  <div className="testAlt">
                    <span>
                      {t(Object.keys(secimler).length)}/{t(sorular.length)} {t("soru cevaplandı")}
                    </span>
                    <button
                      type="button"
                      className="btnAna"
                      disabled={!hepsiCevaplandi}
                      onClick={testiBitir}
                    >
                      {t("Testi Bitir")}
                    </button>
                  </div>
                </div>
              )}

              {sonuc && !sonuc.gecti && (
                <div className="sonuc basarisiz">
                  <strong>
                    {t(`Puanın %${sonuc.puan} (${sonuc.dogru}/${sorular?.length ?? 0})`)}
                  </strong>
                  <p>
                    {t(
                      `Geçmek için en az %${ayar.gecmeYuzdesi} gerekiyor. Ders notlarını tekrar gözden geçirip yeniden dene; her denemede sorular değişir.`
                    )}
                  </p>
                  <div className="pdfButonlar">
                    {pdfUrl && (
                      <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btnIkinci">
                        {t("Notlara Dön")}
                      </a>
                    )}
                    <button type="button" className="btnAna" onClick={testeBasla}>
                      {t("Yeniden Dene")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .onKosul {
          margin: 16px 0;
          padding: 24px;
          border: 1px solid var(--mavi-cizgi);
          border-radius: 20px;
          background: linear-gradient(180deg, rgba(37, 99, 235, 0.08), rgba(37, 99, 235, 0.02)), var(--yuzey);
          scroll-margin-top: 84px;
        }
        .ustEtiket {
          color: var(--mavi);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }
        .ust h2 { margin: 4px 0 6px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
        .ust p { margin: 0 0 18px; color: var(--soluk); font-size: 14px; line-height: 1.6; max-width: 760px; }

        .adimlar { display: flex; flex-direction: column; gap: 10px; }
        .adim {
          padding: 16px 18px;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--yuzey);
        }
        .adim.aktif { border-color: var(--mavi-cizgi); }
        .adim.kilitli { opacity: 0.55; }
        .adimBas { display: flex; align-items: center; gap: 14px; }
        .adimBas > div { display: flex; flex-direction: column; gap: 3px; }
        .adimBas strong { font-size: 15px; font-weight: 600; }
        .adimBas small { color: var(--cok-soluk); font-size: 12px; }
        .no {
          display: grid;
          place-items: center;
          flex: 0 0 34px;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          font-size: 13px;
          font-weight: 700;
        }
        .adim.tamam .no { color: var(--yesil); background: rgba(52, 211, 153, 0.12); }

        .adimIcerik { margin-top: 16px; padding-left: 48px; display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
        .pdfButonlar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        .sayac { color: var(--soluk); font-size: 13px; }
        .sayac b { color: var(--metin); font-variant-numeric: tabular-nums; }

        .btnAna, .btnIkinci {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          padding: 0 18px;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          border-radius: 10px;
          transition: filter 0.15s, background 0.15s, border-color 0.15s, opacity 0.15s;
        }
        .btnAna {
          color: var(--tm-fff-0f172a);
          background: linear-gradient(180deg, var(--mavi), var(--mavi-koyu));
          border: 1px solid rgba(147, 197, 253, 0.3);
        }
        .btnAna:hover:not(:disabled) { filter: brightness(1.08); }
        .btnAna:disabled { opacity: 0.45; cursor: not-allowed; }
        .btnIkinci { color: var(--metin); background: transparent; border: 1px solid var(--cizgi); }
        .btnIkinci:hover { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }

        .sozlesme {
          display: flex;
          gap: 10px;
          max-width: 720px;
          padding: 12px 14px;
          color: var(--metin);
          font-size: 13px;
          line-height: 1.6;
          border: 1px solid var(--cizgi);
          border-radius: 12px;
          background: var(--tm-rgba7112006-rgba25525525509);
          cursor: pointer;
        }
        .sozlesme.pasif { opacity: 0.55; cursor: not-allowed; }
        .sozlesme input { margin-top: 3px; accent-color: var(--mavi-koyu); }
        .not { margin: 0; color: var(--cok-soluk); font-size: 12px; }

        .test { display: flex; flex-direction: column; gap: 12px; width: 100%; }
        .soru {
          margin: 0;
          padding: 14px 16px;
          border: 1px solid var(--cizgi);
          border-radius: 12px;
          background: var(--tm-rgba7112006-rgba25525525509);
        }
        .soruBaslik { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
        .soruNo {
          display: grid;
          place-items: center;
          flex: 0 0 24px;
          height: 24px;
          border-radius: 7px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          font-size: 12px;
          font-weight: 700;
        }
        .soruMetin { font-size: 14px; font-weight: 600; line-height: 1.55; white-space: pre-line; }
        .secenek {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          padding: 9px 12px;
          margin-top: 6px;
          color: var(--tm-b3bccb-334155);
          font-size: 13px;
          line-height: 1.55;
          border: 1px solid var(--cizgi);
          border-radius: 10px;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
        }
        .secenek:hover { border-color: var(--mavi-cizgi); }
        .secenek.secili { border-color: var(--mavi); background: var(--mavi-soft); color: var(--metin); }
        .secenek input { margin-top: 3px; accent-color: var(--mavi-koyu); }
        .testAlt { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: var(--soluk); font-size: 13px; }

        .sonuc { width: 100%; padding: 14px 16px; border-radius: 12px; }
        .sonuc strong { font-size: 15px; }
        .sonuc p { margin: 6px 0 12px; font-size: 13px; line-height: 1.6; color: var(--soluk); }
        .sonuc.basarisiz {
          border: 1px solid var(--tm-rgba248113113022-rgba2203838022);
          background: rgba(248, 113, 113, 0.08);
        }
        .sonuc.basarisiz strong { color: var(--tm-fca5a5-b91c1c); }

        @media (max-width: 640px) {
          .onKosul { padding: 18px; }
          .adimIcerik { padding-left: 0; }
          .testAlt { flex-direction: column; align-items: stretch; }
        }
      `}</style>
    </section>
  );
}

/* ================================================================== */

export default function KursDetaySayfasi() {
  const t = useCeviri();
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const kurs = kursDetaylari.find((item) => item.slug === slug);
  const pdfUrl = kursPdfMap[slug];

  const [acikBolum, setAcikBolum] = useState(0);
  const [seciliAdim, setSeciliAdim] = useState<number | null>(null);
  const [cevaplar, setCevaplar] = useState<Record<number, string>>({});
  const [kontrol, setKontrol] = useState<Kontrol>(null);
  const [ipucuAcik, setIpucuAcik] = useState(false);
  const [tamamlanan, setTamamlanan] = useState<number[]>([]);
  const [satinAlindi, setSatinAlindi] = useState(false);
  const [bildirim, setBildirim] = useState<{
    baslik: string;
    mesaj: string;
    giris?: boolean;
    basari?: boolean;
    sertifika?: boolean;
    gorevler?: boolean;
  } | null>(null);
  const [sertifika, setSertifika] = useState<SunucuSertifikasi | null>(null);
  const [sertifikaAcik, setSertifikaAcik] = useState(false);
  const calismaRef = useRef<HTMLElement | null>(null);
  const onKosulRef = useRef<HTMLDivElement | null>(null);


  useEffect(() => {
    const satinAlmaKontrol = () => {
      try {
        const liste = JSON.parse(
          localStorage.getItem("satinAlinanKurslar") || "[]"
        );
        const girisYapildi = !!aktifKullanici();
        setSatinAlindi(
          girisYapildi &&
            Array.isArray(liste) &&
            liste.some((k: { id?: string | number }) => String(k?.id) === slug)
        );
      } catch {
        setSatinAlindi(false);
      }
    };

    satinAlmaKontrol();
    window.addEventListener("odeme-guncellendi", satinAlmaKontrol);
    window.addEventListener("auth-degisti", satinAlmaKontrol);
    window.addEventListener("storage", satinAlmaKontrol);
    return () => {
      window.removeEventListener("odeme-guncellendi", satinAlmaKontrol);
      window.removeEventListener("auth-degisti", satinAlmaKontrol);
      window.removeEventListener("storage", satinAlmaKontrol);
    };
  }, [slug]);

  // GÜVENLİK (Hafta 11): Tamamlanan adımlar localStorage'dan değil SUNUCUDAN okunur.
  // localStorage'a elle adım eklemek artık ilerleme veya sertifika sağlamaz.
  useEffect(() => {
    let iptal = false;
    const yukle = () => {
      if (!aktifKullanici()) {
        setTamamlanan([]);
        return;
      }
      ilerlemeGetir(slug).then((liste) => {
        if (!iptal) setTamamlanan(liste);
      });
    };
    yukle();
    window.addEventListener("auth-degisti", yukle);
    return () => {
      iptal = true;
      window.removeEventListener("auth-degisti", yukle);
    };
  }, [slug]);

  const tumAdimlar = useMemo(
    () => (kurs ? kurs.mufredat.flatMap((bolum) => bolum.adimlar) : []),
    [kurs]
  );

  // Görevlere erişim ön koşulları: PDF okuma onayı + seviye testi
  const kullaniciEmail = useMemo(
    () => aktifKullanici()?.email?.trim().toLowerCase() || "misafir",
    [slug]
  );
  const onKosul = useKursOnKosul(
    slug,
    kullaniciEmail,
    !!pdfUrl,
    tamamlanan.length > 0
  );
  const erisimAcik = satinAlindi && onKosul.erisimAcik;

  const toplamAdim = tumAdimlar.length;
  const toplamBolum = kurs?.mufredat.length ?? 0;
  const gorevSayisi = toplamAdim;
  const toplamOkuma = useMemo(
    () =>
      tumAdimlar.reduce(
        (toplam, adim) => toplam + (parseInt(adim.okuma, 10) || 0),
        0
      ),
    [tumAdimlar]
  );
  const yuzde =
    toplamAdim === 0
      ? 0
      : Math.round((tamamlanan.length / toplamAdim) * 100);

  const kursTamam =
    toplamAdim > 0 && tumAdimlar.every((x) => tamamlanan.includes(x.id));

  // Sertifikayı SUNUCU verir: sunucudaki kayıtta bütün adımlar tamam değilse 403 döner.
  // Numara tahmin edilemez ve /api/sertifika/dogrula ile doğrulanabilir.
  useEffect(() => {
    if (!kursTamam || !kurs) {
      setSertifika(null);
      return;
    }
    let iptal = false;
    sertifikaAl(slug).then((s) => {
      if (!iptal) setSertifika(s);
    });
    return () => {
      iptal = true;
    };
  }, [kursTamam, slug, kurs]);

  const aktifAdim = erisimAcik
    ? tumAdimlar.find((adim) => adim.id === seciliAdim) ?? null
    : null;

  const onKosulaGit = () => {
    setTimeout(() => {
      onKosulRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };
  const aktifIndex = aktifAdim
    ? tumAdimlar.findIndex((adim) => adim.id === aktifAdim.id)
    : -1;

  const adimSec = (adim: DersAdimi) => {
    if (!satinAlindi) {
      setBildirim({
        baslik: "Kurs kilitli",
        mesaj: "Derslere erişmek için önce kursu satın almalısın.",
      });
      return;
    }

    if (!onKosul.pdfTamam) {
      setBildirim({
        baslik: "Önce ders notları",
        mesaj: "Görevlere başlamadan önce kursun PDF ders notlarını okuyup onaylamalısın.",
      });
      onKosulaGit();
      return;
    }

    if (!onKosul.testTamam) {
      setBildirim({
        baslik: "Seviye testi gerekli",
        mesaj: "Görevlere erişmek için önce kursun seviye testini geçmelisin.",
      });
      onKosulaGit();
      return;
    }

    setSeciliAdim(adim.id);
    setKontrol(null);
    setIpucuAcik(false);
    setCevaplar((onceki) =>
      adim.id in onceki ? onceki : { ...onceki, [adim.id]: adim.baslangic }
    );
    setTimeout(() => {
      calismaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const [kontrolEdiliyor, setKontrolEdiliyor] = useState(false);

  // Görev cevabı SUNUCUYA gönderilir; doğru olup olmadığına sunucu karar verir.
  const gorevKontrolEt = async () => {
    if (!aktifAdim || !kurs || !erisimAcik || kontrolEdiliyor) return;

    const cevap = cevaplar[aktifAdim.id] ?? "";

    // Hızlı ön kontrol (yalnızca kullanıcıya anında geri bildirim için)
    if (!cevapDogruMu(aktifAdim, cevap)) {
      setKontrol("eksik");
      return;
    }

    setKontrolEdiliyor(true);
    const sonuc = await adimGonder(slug, aktifAdim.id, cevap);
    setKontrolEdiliyor(false);

    if (!sonuc.ok) {
      setKontrol(null);
      setBildirim({ baslik: "Kaydedilemedi", mesaj: sonuc.hata });
      return;
    }

    setKontrol(sonuc.dogru ? "dogru" : "eksik");
    if (!sonuc.dogru) return;

    const oncedenTamamdi = tamamlanan.includes(aktifAdim.id);
    const guncel = sonuc.tamamlanan;
    setTamamlanan(guncel);
    if (oncedenTamamdi) return;

    if (sonuc.kursTamam) {
      setBildirim({
        baslik: "Tebrikler!",
        mesaj: "Kursu tamamladın. Sertifikan hazır.",
        basari: true,
        sertifika: true,
      });
    }

    // Profil sayfasındaki ilerleme çubuğu için görüntüleme önbelleği
    // (sertifika kararında KULLANILMAZ).
    const yeniYuzde = Math.round((guncel.length / toplamAdim) * 100);
    try {
      const kKursKey = "profil:kurslar";
      const mevcutKurslar: { id?: string; slug?: string }[] = JSON.parse(
        localStorage.getItem(kKursKey) || "[]"
      );
      const kursVerisi = {
        id: slug,
        slug,
        title: kurs.baslik,
        progress: yeniYuzde,
        updatedAt: Date.now(),
      };
      const kursIndex = mevcutKurslar.findIndex(
        (k) => k.slug === slug || String(k.id) === String(slug)
      );
      const yeniKurslar =
        kursIndex >= 0
          ? mevcutKurslar.map((k, i) => (i === kursIndex ? kursVerisi : k))
          : [...mevcutKurslar, kursVerisi];
      localStorage.setItem(kKursKey, JSON.stringify(yeniKurslar));
      window.dispatchEvent(new Event("kurslar-guncellendi"));
    } catch {
      /* localStorage hatası yoksayılır */
    }
  };

  const sonrakiAdim = () => {
    const sonraki = tumAdimlar[aktifIndex + 1];
    if (!sonraki) return;

    const bolumIndex = kurs!.mufredat.findIndex((b) =>
      b.adimlar.some((x) => x.id === sonraki.id)
    );
    setAcikBolum(bolumIndex);
    adimSec(sonraki);
  };

  const sepeteEkle = () => {
    if (!kurs) return;

    if (!aktifKullanici()) {
      setBildirim({
        baslik: "Giriş gerekli",
        mesaj: "Kursu sepete eklemek için önce giriş yapmalısın.",
        giris: true,
      });
      return;
    }

    try {
      const email =
        aktifKullanici()?.email?.trim().toLowerCase() || "misafir";

      const key = `kurslar:sepet:${email}`;

      const mevcutSepet = JSON.parse(localStorage.getItem(key) || "[]");

      const yeniKurs = {
        slug: kurs.slug,
        baslik: kurs.baslik,
        kategori: kurs.kategori,
        egitmen: kurs.egitmen,
        fiyat: kurs.fiyat,
      };

      if (
        !mevcutSepet.some(
          (item: { slug: string }) => item.slug === kurs.slug
        )
      ) {
        localStorage.setItem(
          key,
          JSON.stringify([...mevcutSepet, yeniKurs])
        );

        window.dispatchEvent(new Event("sepet-degisti"));
      }

      setBildirim({
        baslik: "Sepete eklendi",
        mesaj: "Kurs sepetinize eklendi!",
        basari: true,
      });
    } catch {
      setBildirim({
        baslik: "Hata",
        mesaj: "Sepete eklenirken bir hata oluştu.",
      });
    }
  };

  if (!kurs) {
    return (
      <main className="notFound">
        <div className="notFoundCard">
          <div className="notFoundIcon">?</div>
          <h1>{t("Kurs bulunamadı")}</h1>
          <p>{t("Bu kurs için henüz bir müfredat oluşturulmamış.")}</p>
          <Link href="/kurslar" className="notFoundLink">{t("Kurslara Dön")}</Link>
        </div>
        <style jsx>{`
          .notFound {
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 30px;
            background: radial-gradient(800px circle at 50% 0%, rgba(37, 99, 235, 0.16), transparent 55%), var(--tm-070b14-f5f7fb);
            color: var(--tm-e5e9f0-0f172a);
          }
          .notFoundCard {
            width: min(440px, 100%);
            padding: 40px;
            text-align: center;
            border: 1px solid rgba(148, 163, 184, 0.12);
            border-radius: 22px;
            background: var(--tm-0e1422-ffffff);
            box-shadow: 0 30px 80px -30px var(--tm-rgba00006-rgba152342018);
          }
          .notFoundIcon {
            width: 56px;
            height: 56px;
            margin: 0 auto 18px;
            display: grid;
            place-items: center;
            border-radius: 16px;
            background: rgba(59, 130, 246, 0.12);
            color: var(--tm-93c5fd-1d4ed8);
            font-size: 26px;
            font-weight: 700;
          }
          h1 { margin: 0 0 8px; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; }
          p { margin: 0 0 26px; color: var(--tm-8b95a7-475569); }
          .notFoundCard :global(.notFoundLink) {
            display: inline-flex;
            align-items: center;
            height: 44px;
            padding: 0 20px;
            border-radius: 11px;
            color: #fff;
            background: linear-gradient(180deg, #3b82f6, #2563eb);
            border: 1px solid rgba(147, 197, 253, 0.3);
            text-decoration: none;
            font-weight: 600;
          }
        `}</style>
      </main>
    );
  }

  const baslangicHarfleri = kurs.egitmen
    .split(" ")
    .map((isim) => isim[0])
    .join("")
    .slice(0, 2);

  return (
    <main className="sayfa">
      <div className="arkaPlan" />
      <div className="isik isik1" />
      <div className="isik isik2" />

      <div className="container">
        <Link href="/kurslar" className="geri">
          <span aria-hidden="true">←</span>
          {t("Tüm kurslar")}
        </Link>

        <section className="hero">
          <div className="heroSol">
            <div className="etiketler">
              <span className="kategori">{t(kurs.kategori)}</span>
              <span className="seviye">{t(kurs.seviyeAd)}</span>
            </div>

            <h1>{t(kurs.baslik)}</h1>

            <p className="aciklama">{t(kurs.aciklama)}</p>

            <div className="egitmenSatiri">
              <div className="avatar">{t(baslangicHarfleri)}</div>
              <div>
                <span>{t("Bu kursu veren eğitmen")}</span>
                <strong>{t(kurs.egitmen)}</strong>
                <small>{t(kurs.unvan)}</small>
              </div>
            </div>
          </div>

          <div className="heroSag">
            <div className="fiyat">{t(kurs.fiyat)}</div>
            <div className="fiyatAlt">{t("Tek seferlik ödeme · Süresiz erişim")}</div>

            {satinAlindi ? (
              <div className="garanti">
                <span>✓</span>
                {t(
                  erisimAcik
                    ? "Bu kursa erişimin açık. Aşağıdan derslere başlayabilirsin."
                    : "Kursu satın aldın. Görevlere başlamadan önce ders notlarını okuyup seviye testini geçmelisin."
                )}
              </div>
            ) : (
              <>
                <button type="button" className="anaButon" onClick={sepeteEkle}>
                  {t("Sepete Ekle")}
                  <span aria-hidden="true">→</span>
                </button>
                <div className="garanti">
                  <span>✓</span>
                  {t("Kursa erişim satın alma sonrası kullanılabilir.")}
                </div>
              </>
            )}
          </div>
        </section>

        {/* --- ÖN KOŞULLAR: PDF onayı + seviye testi --- */}
        {satinAlindi && !onKosul.erisimAcik && (
          <div ref={onKosulRef}>
            <KursOnKosul
              slug={slug}
              seviye={kurs.seviyeAd}
              pdfUrl={pdfUrl}
              adimlar={tumAdimlar}
              durum={onKosul}
              onTestGecti={(puan) =>
                setBildirim({
                  baslik: "Seviye testini geçtin!",
                  mesaj: `Puanın %${puan}. Görevler açıldı, müfredattan ilk adıma başlayabilirsin.`,
                  basari: true,
                  gorevler: true,
                })
              }
            />
          </div>
        )}

        {/* --- KURS NOTLARI --- */}
        {(!satinAlindi || onKosul.erisimAcik) && (
        <section className="notlar">
          <div className="notlarIkon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6M8 13h8M8 17h5" />
            </svg>
          </div>

          <div className="notlarMetin">
            <h3>{t("Kurs notları ve kaynaklar")}</h3>
            <p>
              {t(!satinAlindi
                ? "PDF ders notları, kursu satın alan öğrencilere açılır."
                : pdfUrl
                ? "Bu kursa ait PDF notları hazır. Tarayıcıda açabilir ya da indirebilirsin."
                : "Bu kurs için henüz PDF ders notu eklenmedi.")}
            </p>
          </div>

          {satinAlindi && pdfUrl ? (
            <div className="notlarButonlar">
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="pdfAna">
                {t("Görüntüle")}
              </a>
              <a href={pdfUrl} download className="pdfIkinci">
                {t("İndir")}
              </a>
            </div>
          ) : !satinAlindi ? (
            <span className="kilitRozet">{t("🔒 Kilitli")}</span>
          ) : null}
        </section>
        )}

        <section className="istatistikler">
          <div className="istatistik">
            <span className="istatistikIcon">✎</span>
            <div>
              <strong>{t(toplamAdim)} {t("Ders Adımı")}</strong>
              <span>{t("Okuma + uygulama")}</span>
            </div>
          </div>

          <div className="istatistik">
            <span className="istatistikIcon">&lt;/&gt;</span>
            <div>
              <strong>{t(gorevSayisi)} {t("Pratik Görevi")}</strong>
              <span>{t("Yaparak öğren")}</span>
            </div>
          </div>

          <div className="istatistik">
            <span className="istatistikIcon">★</span>
            <div>
              <strong>{t(kurs.puan)}.0</strong>
              <span>{t("Kurs puanı")}</span>
            </div>
          </div>

          <div className="istatistik">
            <span className="istatistikIcon">♙</span>
            <div>
              <strong>{t(kurs.ogrenci)}</strong>
              <span>{t("Öğrenci")}</span>
            </div>
          </div>
        </section>

        <section className="icerikGrid">
          <div className="mufredatAlani">
            <div className="baslikSatiri">
              <div>
                <span className="ustBaslik">{t("KURS İÇERİĞİ")}</span>
                <h2>{t("Müfredat")}</h2>
              </div>

              <div className="mufredatOzet">
                <span>{t(toplamBolum)} {t("Bölüm")}</span>
                <span>{t(toplamAdim)} {t("Adım")}</span>
              </div>
            </div>

            <div className="ilerleme">
              <div className="ilerlemeUst">
                <span>{t("İlerlemen")}</span>
                <strong>
                  {t(tamamlanan.length)}/{t(toplamAdim)} · %{t(yuzde)}
                </strong>
              </div>
              <div className="ilerlemeCubuk">
                <div
                  className="ilerlemeDolu"
                  style={{ width: `${yuzde}%` }}
                />
              </div>

              <div className="sertifikaSatir">
                {sertifika ? (
                  <>
                    <span>{t("Kursu tamamladın.")}</span>
                    <button
                      type="button"
                      className="sertifikaLink"
                      onClick={() => setSertifikaAcik(true)}
                    >
                      {t("Sertifikayı görüntüle →")}
                    </button>
                  </>
                ) : (
                  <span>{t("Sertifika, tüm adımlar tamamlanınca açılır.")}</span>
                )}
              </div>
            </div>

            <div className="mufredatListe">
              {kurs.mufredat.map((bolum, index) => {
                const acik = acikBolum === index;
                const bolumTamam = bolum.adimlar.filter((x) =>
                  tamamlanan.includes(x.id)
                ).length;

                return (
                  <div
                    className={`bolum ${acik ? "acik" : ""}`}
                    key={bolum.bolumBaslik}
                  >
                    <button
                      type="button"
                      className="bolumBaslik"
                      aria-expanded={acik}
                      onClick={() => setAcikBolum(acik ? -1 : index)}
                    >
                      <div className="bolumSol">
                        <span className="bolumNo">
                          {t(String(index + 1).padStart(2, "0"))}
                        </span>
                        <div>
                          <strong>{t(bolum.bolumBaslik)}</strong>
                          <span>
                            {t(bolumTamam)}/{t(bolum.adimlar.length)} {t("adım tamamlandı")}
                          </span>
                        </div>
                      </div>
                      <span className="ok" aria-hidden="true">{t(acik ? "−" : "+")}</span>
                    </button>

                    {acik && (
                      <div className="dersler">
                        {bolum.adimlar.map((adim) => {
                          const bitti = tamamlanan.includes(adim.id);

                          return (
                            <button
                              type="button"
                              className={`ders ${
                                seciliAdim === adim.id && erisimAcik
                                  ? "secili"
                                  : ""
                              } ${!erisimAcik ? "kilitli" : ""}`}
                              key={adim.id}
                              aria-disabled={!erisimAcik || undefined}
                              onClick={() => adimSec(adim)}
                            >
                              <span
                                className={`adimIkon ${bitti ? "bitti" : ""}`}
                              >
                                {t(!erisimAcik
                                  ? "🔒"
                                  : bitti
                                  ? "✓"
                                  : turIkon[adim.tur])}
                              </span>

                              <span className="dersBilgi">
                                <strong>{t(adim.baslik)}</strong>
                                <small>
                                  {t(!satinAlindi
                                    ? "Kursu satın aldıktan sonra açılır"
                                    : !erisimAcik
                                    ? "Ders notlarını onaylayıp seviye testini geçince açılır"
                                    : adim.talimat)}
                                </small>
                              </span>

                              <span className={`tur tur-${adim.tur}`}>
                                {t(turEtiket[adim.tur])}
                              </span>

                              <span className="okuma">{t(adim.okuma)}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="yanPanel">
            <div className="panel">
              <div className="panelBaslik">
                <span className="panelEtiket">{t("KURSA DAHİL")}</span>
                <h3>{t("Bu eğitimde")}</h3>
              </div>

              <ul>
                <li>
                  <span>✓</span>
                  {t(toplamAdim)} {t("interaktif ders adımı")}
                </li>
                <li>
                  <span>✓</span>
                  {t("PDF ders notları + seviye testi")}
                </li>
                <li>
                  <span>✓</span>
                  {t("Her adımda kısa teori + pratik görevi")}
                </li>
                <li>
                  <span>✓</span>
                  {t("Anında geri bildirim")}
                </li>
                <li>
                  <span>✓</span>
                  {t("İlerleme takibi")}
                </li>
                <li>
                  <span>✓</span>
                  {t("Gerçek proje çalışmaları")}
                </li>
              </ul>
            </div>

            <div className="panel egitmenPanel">
              <span className="panelEtiket">{t("EĞİTMEN")}</span>
              <div className="egitmenBuyuk">{t(baslangicHarfleri)}</div>
              <h3>{t(kurs.egitmen)}</h3>
              <p>{t(kurs.unvan)}</p>

              <Link
                href={`/egitmenler/${kurs.slug}`}
                className="egitmenLink"
              >
                {t("Eğitmeni İncele")}
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="panel bilgiPanel">
              <div>
                <span>{t("Seviye")}</span>
                <strong>{t(kurs.seviyeAd)}</strong>
              </div>
              <div>
                <span>{t("Kategori")}</span>
                <strong>{t(kurs.kategori)}</strong>
              </div>
              <div>
                <span>{t("Toplam Adım")}</span>
                <strong>{t(toplamAdim)}</strong>
              </div>
              <div>
                <span>{t("Tahmini Okuma")}</span>
                <strong>~{t(toplamOkuma)} {t("dk")}</strong>
              </div>
            </div>
          </aside>
        </section>

        {aktifAdim && (
          <section className="calisma" ref={calismaRef}>
            <div className="calismaUst">
              <div>
                <span className="onizlemeEtiket">
                  {t("ADIM")}{" "}{t(aktifIndex + 1)} / {t(toplamAdim)} ·{" "}
                  {t(turEtiket[aktifAdim.tur].toUpperCase())}
                </span>
                <h2>{t(aktifAdim.baslik)}</h2>
              </div>
              <span className="okuma">{t(aktifAdim.okuma)}</span>
            </div>

            <div className="calismaGovde">
              <div className="teoriKutu">
                <h4>{t("📖 Kısa Bilgi")}</h4>
                {aktifAdim.teori.split("\n\n").map((paragraf, i) => (
                  <p key={i}>{t(paragraf)}</p>
                ))}
              </div>

              <div className="gorevKutu">
                <h4>{t("🎯 Görev")}</h4>
                <p className="talimat">{t(aktifAdim.talimat)}</p>

                <textarea
                  className="editor"
                  spellCheck={false}
                  value={cevaplar[aktifAdim.id] ?? ""}
                  onChange={(e) => {
                    setCevaplar({
                      ...cevaplar,
                      [aktifAdim.id]: e.target.value,
                    });
                    setKontrol(null);
                  }}
                  placeholder={t("Cevabını buraya yaz...")}
                  rows={8}
                />

                {kontrol === "dogru" && (
                  <div className="sonuc dogru">
                    {t("✓ Harika! Görevi tamamladın.")}
                  </div>
                )}

                {kontrol === "eksik" && (
                  <div className="sonuc eksik">
                    {t("Henüz tam değil. Cevabını gözden geçirip tekrar dene.")}
                  </div>
                )}

                {ipucuAcik && (
                  <div className="ipucu">💡 {t(aktifAdim.ipucu)}</div>
                )}

                <div className="butonSatiri">
                  <button
                    type="button"
                    className="kontrolButon"
                    onClick={gorevKontrolEt}
                    disabled={kontrolEdiliyor}
                    aria-busy={kontrolEdiliyor}
                  >
                    {t(kontrolEdiliyor ? "Kontrol ediliyor..." : "Kontrol Et")}
                  </button>

                  <button
                    type="button"
                    className="ikinciButon"
                    onClick={() => setIpucuAcik((v) => !v)}
                  >
                    {t(ipucuAcik ? "İpucunu Gizle" : "İpucu Göster")}
                  </button>

                  {kontrol === "dogru" && aktifIndex < toplamAdim - 1 && (
                    <button
                      type="button"
                      className="ikinciButon sonraki"
                      onClick={sonrakiAdim}
                    >
                      {t("Sonraki Adım →")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {sertifika && (
        <SertifikaModal
          acik={sertifikaAcik}
          onKapat={() => setSertifikaAcik(false)}
          ad={sertifika.ad}
          kursBaslik={sertifika.kurs}
          tarih={sertifika.tarih}
          no={sertifika.no}
          egitmen={sertifika.egitmen}
          unvan={sertifika.unvan}
        />
      )}

      {bildirim && (
        <div className="modalArka" onClick={() => setBildirim(null)}>
          <div
            className="modalKutu"
            role="alertdialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`modalIkon ${bildirim.basari ? "basari" : ""}`}>
              {t(bildirim.basari
                ? "✓"
                : bildirim.giris
                ? "🔒"
                : "!")}
            </div>

            <div className="modalBaslik">{t(bildirim.baslik)}</div>
            <div className="modalMesaj">{t(bildirim.mesaj)}</div>

            <div className="modalButonlar">
              {bildirim.giris && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => router.push("/giris")}
                >
                  {t("Giriş Yap")}
                </button>
              )}

              {bildirim.gorevler && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => {
                    setBildirim(null);
                    const ilk =
                      tumAdimlar.find((x) => !tamamlanan.includes(x.id)) ??
                      tumAdimlar[0];
                    if (!ilk) return;
                    setAcikBolum(
                      kurs.mufredat.findIndex((b) =>
                        b.adimlar.some((x) => x.id === ilk.id)
                      )
                    );
                    adimSec(ilk);
                  }}
                >
                  {t("Görevlere Başla")}
                </button>
              )}

              {bildirim.basari && !bildirim.sertifika && !bildirim.gorevler && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => router.push("/sepet")}
                >
                  {t("Sepete Git")}
                </button>
              )}

              {bildirim.sertifika && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => {
                    setBildirim(null);
                    setSertifikaAcik(true);
                  }}
                >
                  {t("Sertifikayı Gör")}
                </button>
              )}

              <button
                type="button"
                className="modalIkinci"
                onClick={() => setBildirim(null)}
              >
                {t(bildirim.giris ? "Vazgeç" : "Tamam")}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        * { box-sizing: border-box; }

        /* ===== Renk paleti ===== */
        .sayfa {
          --mavi: var(--tm-3b82f6-1d4ed8);
          --mavi-koyu: #2563eb;
          --mavi-acik: var(--tm-93c5fd-1d4ed8);
          --mavi-soft: rgba(59, 130, 246, 0.12);
          --mavi-cizgi: rgba(59, 130, 246, 0.35);
          --yuzey: var(--tm-0e1422-ffffff);
          --yuzey-2: var(--tm-121a2b-ffffff);
          --cizgi: rgba(148, 163, 184, 0.12);
          --metin: var(--tm-e5e9f0-0f172a);
          --soluk: var(--tm-8b95a7-475569);
          --cok-soluk: var(--tm-5f6b7f-64748b);
          --yesil: var(--tm-34d399-059669);

          position: relative;
          min-height: 100vh;
          overflow: hidden;
          padding: 28px 20px 100px;
          color: var(--metin);
          background:
            radial-gradient(900px circle at 80% -10%, rgba(37, 99, 235, 0.14), transparent 60%),
            var(--tm-070b14-f5f7fb);
        }
        .arkaPlan {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.18;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: linear-gradient(to bottom, black, transparent 60%);
        }
        .isik {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.07;
          pointer-events: none;
          background: var(--mavi);
        }
        .isik1 { top: 260px; left: -200px; }
        .isik2 { top: 760px; right: -200px; }
        .container {
          position: relative;
          z-index: 1;
          width: min(1180px, 100%);
          margin: 0 auto;
        }

        /* ===== Geri bağlantısı ===== */
        .container :global(.geri) {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 22px;
          padding: 8px 12px 8px 10px;
          color: var(--soluk);
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          border-radius: 10px;
          transition: color 0.15s, background 0.15s;
        }
        .container :global(.geri:hover) {
          color: var(--metin);
          background: var(--mavi-soft);
        }
        .container :global(.geri span) {
          transition: transform 0.2s;
        }
        .container :global(.geri:hover span) {
          transform: translateX(-3px);
        }

        /* ===== Hero ===== */
        .hero {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 32px;
          padding: 40px;
          border: 1px solid var(--cizgi);
          border-radius: 24px;
          background: linear-gradient(180deg, var(--yuzey-2), var(--yuzey));
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.04) inset, 0 30px 80px -30px var(--tm-rgba00006-rgba152342018);
        }
        .etiketler { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
        .kategori, .seviye {
          display: inline-flex;
          align-items: center;
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
        }
        .kategori {
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border: 1px solid var(--mavi-cizgi);
        }
        .seviye {
          color: var(--soluk);
          background: rgba(148, 163, 184, 0.08);
          border: 1px solid var(--cizgi);
        }
        h1 {
          max-width: 800px;
          margin: 0;
          font-size: clamp(34px, 4.6vw, 54px);
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -0.035em;
        }
        .aciklama {
          max-width: 720px;
          margin: 18px 0 28px;
          color: var(--soluk);
          font-size: 17px;
          line-height: 1.7;
        }
        .egitmenSatiri { display: flex; align-items: center; gap: 12px; }
        .avatar, .egitmenBuyuk {
          display: grid;
          place-items: center;
          font-weight: 700;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border: 1px solid var(--mavi-cizgi);
        }
        .avatar { width: 44px; height: 44px; border-radius: 12px; font-size: 14px; }
        .egitmenSatiri > div:last-child { display: flex; flex-direction: column; }
        .egitmenSatiri span { margin-bottom: 1px; color: var(--cok-soluk); font-size: 11px; }
        .egitmenSatiri strong { font-size: 14px; font-weight: 600; }
        .egitmenSatiri small { color: var(--soluk); font-size: 12px; }

        /* Fiyat kartı */
        .heroSag {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 24px;
          border: 1px solid var(--cizgi);
          border-radius: 18px;
          background: var(--tm-rgba7112005-rgba25525525509);
        }
        .fiyat { font-size: 40px; font-weight: 700; letter-spacing: -0.03em; line-height: 1; }
        .fiyatAlt { margin: 6px 0 20px; color: var(--cok-soluk); font-size: 12px; }

        /* Ana buton */
        .anaButon {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          height: 52px;
          padding: 0 18px;
          overflow: hidden;
          color: var(--tm-fff-0f172a);
          font-size: 15px;
          font-weight: 600;
          letter-spacing: -0.01em;
          cursor: pointer;
          background: linear-gradient(180deg, var(--mavi), var(--mavi-koyu));
          border: 1px solid rgba(147, 197, 253, 0.3);
          border-radius: 12px;
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.18) inset,
            0 10px 28px -10px rgba(37, 99, 235, 0.7);
          transition: transform 0.15s, box-shadow 0.2s, filter 0.2s;
        }
        .anaButon:hover {
          filter: brightness(1.08);
          transform: translateY(-1px);
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.2) inset,
            0 14px 34px -10px rgba(37, 99, 235, 0.85);
        }
        .anaButon:active { transform: translateY(0); }
        .anaButon span { transition: transform 0.2s; }
        .anaButon:hover span { transform: translateX(4px); }
        .anaButon::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(110deg, transparent 35%, var(--tm-rgba255255255022-rgba152342014) 50%, transparent 65%);
          transform: translateX(-100%);
          transition: transform 0.7s;
        }
        .anaButon:hover::after { transform: translateX(100%); }

        .garanti {
          display: flex;
          gap: 8px;
          margin-top: 14px;
          color: var(--soluk);
          font-size: 12px;
          line-height: 1.5;
        }
        .garanti span { color: var(--yesil); font-weight: 700; }

        /* ===== Kurs notları ===== */
        .notlar {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 16px 0;
          padding: 18px 20px;
          border: 1px solid var(--cizgi);
          border-radius: 18px;
          background: var(--yuzey);
        }
        .notlarIkon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 46px;
          height: 46px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border-radius: 12px;
        }
        .notlarMetin { flex: 1; min-width: 0; }
        .notlarMetin h3 { margin: 0 0 3px; font-size: 15px; font-weight: 600; }
        .notlarMetin p { margin: 0; color: var(--soluk); font-size: 13px; }
        .notlarButonlar { display: flex; gap: 8px; }
        .pdfAna, .pdfIkinci {
          display: inline-flex;
          align-items: center;
          height: 38px;
          padding: 0 16px;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          border-radius: 10px;
          transition: background 0.15s, border-color 0.15s, filter 0.15s;
        }
        .pdfAna {
          color: var(--tm-fff-0f172a);
          background: var(--mavi-koyu);
          border: 1px solid rgba(147, 197, 253, 0.25);
        }
        .pdfAna:hover { filter: brightness(1.1); }
        .pdfIkinci {
          color: var(--metin);
          background: transparent;
          border: 1px solid var(--cizgi);
        }
        .pdfIkinci:hover { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }
        .kilitRozet {
          flex-shrink: 0;
          padding: 6px 12px;
          color: var(--soluk);
          font-size: 12px;
          border: 1px solid var(--cizgi);
          border-radius: 999px;
        }

        /* ===== İstatistikler ===== */
        .istatistikler {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          margin: 0 0 40px;
          overflow: hidden;
          border: 1px solid var(--cizgi);
          border-radius: 18px;
          background: var(--yuzey);
        }
        .istatistik {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 20px;
          border-right: 1px solid var(--cizgi);
        }
        .istatistik:last-child { border-right: 0; }
        .istatistikIcon {
          display: grid;
          place-items: center;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
        }
        .istatistik div { display: flex; flex-direction: column; gap: 1px; }
        .istatistik strong { font-size: 15px; font-weight: 600; }
        .istatistik span:last-child { color: var(--cok-soluk); font-size: 12px; }

        /* ===== Müfredat ===== */
        .icerikGrid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 28px;
          align-items: start;
        }
        .baslikSatiri {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 16px;
        }
        .ustBaslik, .panelEtiket, .onizlemeEtiket {
          color: var(--mavi);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }
        .baslikSatiri h2 { margin: 4px 0 0; font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
        .mufredatOzet { display: flex; gap: 6px; }
        .mufredatOzet span {
          padding: 6px 10px;
          color: var(--soluk);
          font-size: 12px;
          border: 1px solid var(--cizgi);
          border-radius: 8px;
        }
        .ilerleme {
          margin-bottom: 14px;
          padding: 14px 16px;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--yuzey);
        }
        .ilerlemeUst {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          color: var(--soluk);
          font-size: 12px;
        }
        .ilerlemeUst strong { color: var(--metin); font-weight: 600; }
        .ilerlemeCubuk {
          height: 6px;
          overflow: hidden;
          border-radius: 99px;
          background: rgba(148, 163, 184, 0.1);
        }
        .ilerlemeDolu {
          height: 100%;
          border-radius: 99px;
          background: linear-gradient(90deg, var(--mavi-koyu), #60a5fa);
          box-shadow: 0 0 12px rgba(59, 130, 246, 0.5);
          transition: width 0.4s ease;
        }
        .mufredatListe { display: flex; flex-direction: column; gap: 8px; }
        .bolum {
          overflow: hidden;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--yuzey);
          transition: border-color 0.2s;
        }
        .bolum.acik { border-color: var(--mavi-cizgi); }
        .bolumBaslik {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 16px 18px;
          color: var(--metin);
          text-align: left;
          cursor: pointer;
          background: transparent;
          border: 0;
        }
        .bolumBaslik:hover { background: rgba(59, 130, 246, 0.04); }
        .bolumSol { display: flex; align-items: center; gap: 14px; }
        .bolumNo {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          color: var(--mavi-acik);
          font-family: ui-monospace, Consolas, monospace;
          font-size: 12px;
          font-weight: 600;
          background: var(--mavi-soft);
          border-radius: 10px;
        }
        .bolumSol div { display: flex; flex-direction: column; gap: 3px; }
        .bolumSol strong { font-size: 14px; font-weight: 600; }
        .bolumSol span { color: var(--cok-soluk); font-size: 12px; }
        .ok { color: var(--soluk); font-size: 20px; }
        .dersler { padding: 0 8px 8px; }
        .ders {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 10px;
          color: var(--metin);
          text-align: left;
          cursor: pointer;
          background: transparent;
          border: 0;
          border-top: 1px solid rgba(148, 163, 184, 0.06);
          border-radius: 10px;
          transition: background 0.15s;
        }
        .ders:hover { background: rgba(59, 130, 246, 0.06); }
        .ders.secili {
          background: var(--mavi-soft);
          box-shadow: inset 3px 0 0 var(--mavi);
        }
        .ders.kilitli { opacity: 0.7; cursor: not-allowed; }
        .adimIkon {
          display: grid;
          place-items: center;
          flex: 0 0 32px;
          width: 32px;
          height: 32px;
          color: var(--mavi-acik);
          font-size: 11px;
          font-weight: 700;
          background: var(--mavi-soft);
          border-radius: 9px;
        }
        .adimIkon.bitti { color: var(--yesil); background: rgba(52, 211, 153, 0.12); }
        .dersBilgi { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }
        .dersBilgi strong { font-size: 13px; font-weight: 600; line-height: 1.4; }
        .dersBilgi small { color: var(--cok-soluk); font-size: 12px; line-height: 1.4; }
        .tur, .okuma {
          flex: 0 0 auto;
          padding: 4px 8px;
          font-size: 11px;
          font-weight: 600;
          border-radius: 6px;
        }
        .okuma { color: var(--soluk); font-weight: 500; background: rgba(148, 163, 184, 0.08); }
        .tur-teori { color: var(--tm-a5b4fc-4f46e5); background: rgba(129, 140, 248, 0.1); }
        .tur-kod { color: var(--mavi-acik); background: var(--mavi-soft); }
        .tur-proje { color: var(--tm-7dd3fc-0369a1); background: rgba(14, 165, 233, 0.12); }

        /* ===== Yan panel ===== */
        .yanPanel { position: sticky; top: 84px; display: flex; flex-direction: column; gap: 12px; }
        .panel {
          padding: 22px;
          border: 1px solid var(--cizgi);
          border-radius: 16px;
          background: var(--yuzey);
        }
        .panelBaslik h3 { margin: 4px 0 16px; font-size: 19px; font-weight: 600; }
        .panel ul { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
        .panel li { display: flex; align-items: flex-start; gap: 10px; color: var(--soluk); font-size: 13px; line-height: 1.5; }
        .panel li span { color: var(--mavi); font-weight: 700; }
        .egitmenPanel { text-align: center; }
        .egitmenBuyuk { width: 60px; height: 60px; margin: 14px auto 12px; font-size: 18px; border-radius: 16px; }
        .egitmenPanel h3 { margin: 0; font-size: 16px; font-weight: 600; }
        .egitmenPanel p { margin: 4px 0 16px; color: var(--cok-soluk); font-size: 12px; }
        .panel :global(.egitmenLink) {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 40px;
          color: var(--metin);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid var(--cizgi);
          border-radius: 10px;
          transition: border-color 0.15s, background 0.15s;
        }
        .panel :global(.egitmenLink:hover) { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }
        .bilgiPanel { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 12px; }
        .bilgiPanel div { display: flex; flex-direction: column; gap: 4px; }
        .bilgiPanel span { color: var(--cok-soluk); font-size: 11px; }
        .bilgiPanel strong { color: var(--metin); font-size: 13px; font-weight: 600; }

        /* ===== Çalışma alanı ===== */
        .calisma {
          margin-top: 32px;
          padding: 26px;
          border: 1px solid var(--mavi-cizgi);
          border-radius: 20px;
          background: linear-gradient(180deg, rgba(37, 99, 235, 0.08), rgba(37, 99, 235, 0.02)), var(--yuzey);
          scroll-margin-top: 84px;
        }
        .calismaUst { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 20px; }
        .calismaUst h2 { margin: 6px 0 0; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; }
        .calismaGovde { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .teoriKutu, .gorevKutu {
          padding: 20px;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--tm-rgba7112006-rgba25525525509);
        }
        .teoriKutu h4, .gorevKutu h4 { margin: 0 0 12px; font-size: 14px; font-weight: 600; }
        .teoriKutu p { margin: 0 0 12px; color: var(--tm-b3bccb-334155); font-size: 14px; line-height: 1.75; }
        .talimat { margin: 0 0 14px; color: var(--metin); font-size: 14px; line-height: 1.65; }
        .editor {
          width: 100%;
          padding: 14px;
          color: var(--metin);
          font-family: "Fira Code", Consolas, monospace;
          font-size: 13px;
          line-height: 1.6;
          background: var(--tm-050810-ffffff);
          border: 1px solid var(--cizgi);
          border-radius: 12px;
          outline: none;
          resize: vertical;
          caret-color: var(--mavi);
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .editor:focus { border-color: var(--mavi-cizgi); box-shadow: 0 0 0 3px var(--mavi-soft); }
        .sonuc { margin-top: 12px; padding: 10px 14px; font-size: 13px; font-weight: 600; border-radius: 10px; }
        .sonuc.dogru { color: var(--tm-6ee7b7-047857); background: rgba(52, 211, 153, 0.08); border: 1px solid var(--tm-rgba52211153025-rgba5150105025); }
        .sonuc.eksik { color: var(--tm-fca5a5-b91c1c); background: rgba(248, 113, 113, 0.08); border: 1px solid var(--tm-rgba248113113022-rgba2203838022); }
        .ipucu {
          margin-top: 12px;
          padding: 10px 14px;
          color: var(--mavi-acik);
          font-size: 13px;
          background: var(--mavi-soft);
          border: 1px solid var(--mavi-cizgi);
          border-radius: 10px;
        }
        .butonSatiri { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
        .kontrolButon, .ikinciButon, .modalAna, .modalIkinci {
          height: 42px;
          padding: 0 18px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border-radius: 10px;
          transition: filter 0.15s, transform 0.15s, border-color 0.15s, background 0.15s;
        }
        .kontrolButon, .modalAna {
          color: var(--tm-fff-0f172a);
          background: linear-gradient(180deg, var(--mavi), var(--mavi-koyu));
          border: 1px solid rgba(147, 197, 253, 0.3);
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.15) inset, 0 8px 20px -10px rgba(37, 99, 235, 0.7);
        }
        .kontrolButon:hover, .modalAna:hover { filter: brightness(1.08); transform: translateY(-1px); }
        .ikinciButon, .modalIkinci {
          color: var(--metin);
          background: transparent;
          border: 1px solid var(--cizgi);
        }
        .ikinciButon:hover, .modalIkinci:hover { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }
        .ikinciButon.sonraki { color: var(--mavi-acik); border-color: var(--mavi-cizgi); }

        /* Klavye odağı */
        button:focus-visible, a:focus-visible {
          outline: 2px solid var(--mavi);
          outline-offset: 2px;
        }

        /* ===== Modal ===== */
        .modalArka {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(3, 6, 14, 0.72);
          backdrop-filter: blur(6px);
        }
        .modalKutu {
          width: min(400px, 100%);
          padding: 30px 26px 24px;
          text-align: center;
          background: var(--yuzey-2);
          border: 1px solid var(--cizgi);
          border-radius: 20px;
          box-shadow: 0 30px 80px var(--tm-rgba000055-rgba152342018);
        }
        .modalIkon {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          margin: 0 auto 16px;
          color: var(--mavi-acik);
          font-size: 22px;
          font-weight: 700;
          background: var(--mavi-soft);
          border-radius: 16px;
        }
        .modalIkon.basari { color: var(--yesil); background: rgba(52, 211, 153, 0.12); }
        .modalBaslik { margin-bottom: 8px; color: var(--tm-f8fafc-0f172a); font-size: 19px; font-weight: 700; }
        .modalMesaj { margin-bottom: 22px; color: var(--soluk); font-size: 14px; line-height: 1.6; }
        .modalButonlar { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }

        .sertifikaSatir {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 10px;
          color: var(--cok-soluk);
          font-size: 12px;
        }
        .sertifikaLink {
          padding: 0;
          color: var(--mavi-acik);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          background: none;
          border: 0;
        }
        .sertifikaLink:hover { color: #bfdbfe; text-decoration: underline; }

        /* ===== Mobil ===== */
        @media (max-width: 960px) {
          .hero { grid-template-columns: 1fr; padding: 28px; }
          .icerikGrid { grid-template-columns: 1fr; }
          .yanPanel { position: static; }
          .calismaGovde { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .sayfa { padding: 20px 14px 80px; }
          .hero { padding: 22px; border-radius: 18px; }
          .istatistikler { grid-template-columns: 1fr 1fr; }
          .istatistik:nth-child(2) { border-right: 0; }
          .istatistik:nth-child(-n + 2) { border-bottom: 1px solid var(--cizgi); }
          .notlar { flex-wrap: wrap; }
          .notlarButonlar { width: 100%; }
          .notlarButonlar a { flex: 1; justify-content: center; }
          .tur { display: none; }
          .baslikSatiri { flex-direction: column; align-items: flex-start; }
        }
        @media (prefers-reduced-motion: reduce) {
          .anaButon::after { display: none; }
          * { transition: none !important; }
        }
      `}</style>
    </main>
  );
}