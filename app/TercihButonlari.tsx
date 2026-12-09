// DOSYA YOLU: app/TercihButonlari.tsx
// app/TercihButonlari.tsx
// Navbar için tema (koyu/açık) butonu ve dil (TR/EN/FR) menüsü.
// Kullanım: import TercihButonlari from "@/app/TercihButonlari";  →  <TercihButonlari />
"use client";

import { useEffect, useRef, useState } from "react";
import { useTercihler, type Dil } from "./tercihler";

const DILLER: { kod: Dil; kisa: string; ad: string }[] = [
  { kod: "tr", kisa: "TR", ad: "Türkçe" },
  { kod: "en", kisa: "EN", ad: "English" },
  { kod: "fr", kisa: "FR", ad: "Français" },
];

const YAZI = {
  tr: { koyuya: "Koyu temaya geç", aciga: "Açık temaya geç", dil: "Dil seç" },
  en: { koyuya: "Switch to dark theme", aciga: "Switch to light theme", dil: "Choose language" },
  fr: { koyuya: "Passer au thème sombre", aciga: "Passer au thème clair", dil: "Choisir la langue" },
};

export default function TercihButonlari() {
  const { tema, dil, temaAyarla, dilAyarla } = useTercihler();
  const [menuAcik, setMenuAcik] = useState(false);
  const kapRef = useRef<HTMLDivElement>(null);
  const acik = tema === "acik";
  const y = YAZI[dil];

  // Menü dışına tıklanınca veya Esc'e basılınca kapat
  useEffect(() => {
    function disTik(e: MouseEvent) {
      if (kapRef.current && !kapRef.current.contains(e.target as Node)) setMenuAcik(false);
    }
    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuAcik(false);
    }
    document.addEventListener("click", disTik);
    document.addEventListener("keydown", tus);
    return () => {
      document.removeEventListener("click", disTik);
      document.removeEventListener("keydown", tus);
    };
  }, []);

  const kutu: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 40,
    minWidth: 40,
    padding: "0 12px",
    borderRadius: 999,
    border: `1px solid ${acik ? "#e2e8f0" : "rgba(255,255,255,0.12)"}`,
    background: acik ? "#ffffff" : "rgba(255,255,255,0.04)",
    color: acik ? "#0f172a" : "#e2e8f0",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 0.5,
    cursor: "pointer",
    transition: "background 0.2s, border-color 0.2s, color 0.2s",
  };

  const menu: React.CSSProperties = {
    position: "absolute",
    top: "calc(100% + 10px)",
    right: 0,
    zIndex: 20,
    minWidth: 170,
    padding: 6,
    borderRadius: 12,
    background: acik ? "#ffffff" : "#121522",
    border: `1px solid ${acik ? "#e2e8f0" : "rgba(255,255,255,0.1)"}`,
    boxShadow: acik ? "0 16px 32px rgba(15,23,42,0.12)" : "0 16px 32px rgba(0,0,0,0.5)",
  };

  const temaYazi = acik ? y.koyuya : y.aciga;
  const secili = DILLER.find((d) => d.kod === dil) ?? DILLER[0];

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <button
        type="button"
        onClick={() => temaAyarla(acik ? "koyu" : "acik")}
        aria-label={temaYazi}
        title={temaYazi}
        style={{ ...kutu, padding: 0, width: 40 }}
      >
        {acik ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        )}
      </button>

      <div ref={kapRef} style={{ position: "relative" }}>
        <button
          type="button"
          onClick={() => setMenuAcik((v) => !v)}
          aria-label={y.dil}
          title={y.dil}
          aria-haspopup="listbox"
          aria-expanded={menuAcik}
          style={kutu}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
          </svg>
          {secili.kisa}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: 0.6 }}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>

        {menuAcik && (
          <ul role="listbox" aria-label={y.dil} style={{ ...menu, listStyle: "none", margin: 0 }}>
            {DILLER.map((d) => {
              const seciliMi = d.kod === dil;
              return (
                <li key={d.kod}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={seciliMi}
                    lang={d.kod}
                    onClick={() => {
                      dilAyarla(d.kod);
                      setMenuAcik(false);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      width: "100%",
                      padding: "9px 10px",
                      border: "none",
                      borderRadius: 8,
                      background: seciliMi ? (acik ? "rgba(79,70,229,0.08)" : "rgba(99,102,241,0.15)") : "transparent",
                      color: acik ? "#0f172a" : "#e2e8f0",
                      fontSize: 14,
                      fontWeight: seciliMi ? 700 : 500,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-grid",
                        placeItems: "center",
                        width: 28,
                        height: 20,
                        borderRadius: 5,
                        fontSize: 11,
                        fontWeight: 700,
                        border: `1px solid ${acik ? "#cbd5e1" : "rgba(255,255,255,0.2)"}`,
                        color: seciliMi ? (acik ? "#4f46e5" : "#a5b4fc") : "inherit",
                      }}
                    >
                      {d.kisa}
                    </span>
                    <span style={{ flex: 1 }}>{d.ad}</span>
                    {seciliMi && <span aria-hidden="true">✓</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}