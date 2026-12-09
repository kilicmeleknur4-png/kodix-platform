"use client";

import { useCeviri } from "@/app/ceviri";
import React from "react";

type Props = {
  acik: boolean;
  onKapat: () => void;
  ad: string;
  kursBaslik: string;
  tarih: string;
  no: string;
  egitmen: string;
  unvan: string;
};

export function sertifikaAdiBul(kullanici: any): string {
  if (!kullanici) return "Öğrenci";
  return (
    kullanici.adSoyad ||
    kullanici.fullName ||
    kullanici.isim ||
    kullanici.name ||
    kullanici.ad ||
    (kullanici.email ? String(kullanici.email).split("@")[0] : "Öğrenci")
  );
}

export default function SertifikaModal(p: Props) {
  const t = useCeviri();
  if (!p.acik) return null;

  return (
    <div
      onClick={p.onKapat}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        display: "grid",
        placeItems: "center",
        background: "rgba(0,0,0,0.75)",
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(760px, 100%)",
          padding: 40,
          textAlign: "center",
          background: "#fffbeb",
          color: "#1e293b",
          border: "4px double #b45309",
          borderRadius: 12,
        }}
      >
        <div style={{ letterSpacing: 3, fontWeight: 800, color: "#92400e" }}>
          {t("TAMAMLAMA SERTİFİKASI")}
        </div>
        <p>{t("Bu sertifika")}</p>
        <h2 style={{ fontSize: 36, margin: "8px 0" }}>{t(p.ad)}</h2>
        <p>{t("adlı öğrencinin aşağıdaki kursu başarıyla tamamladığını belgeler.")}</p>
        <h3 style={{ fontSize: 24, color: "#4f46e5" }}>{t(p.kursBaslik)}</h3>
        <p>
          {t("Tarih:")}{" "}{t(new Date(p.tarih).toLocaleDateString("tr-TR"))}
          <br />
          {t("Eğitmen:")}{" "}{t(p.egitmen)} ({t(p.unvan)})
          <br />
          {t("Sertifika No:")}{" "}{t(p.no)}
        </p>
        <button
          onClick={p.onKapat}
          style={{ padding: "10px 24px", fontWeight: 800, cursor: "pointer" }}
        >
          {t("Kapat")}
        </button>
      </div>
    </div>
  );
}