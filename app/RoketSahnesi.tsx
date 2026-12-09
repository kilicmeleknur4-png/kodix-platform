// app/RoketSahnesi.tsx
"use client";
import { useCeviri } from "@/app/ceviri";
import { useEffect, useState, type CSSProperties } from "react";
import styles from "./RoketSahnesi.module.css";

/* Sahne oranı (CSS'teki aspect-ratio ile aynı olmalı) */
const W = 480;
const H = 420;
/* Roketin fırlatıldığı nokta (% olarak) */
const BASE = { x: 50, y: 86 };

/* Roketin sırayla vuracağı hedefler (x, y: % olarak) */
const hedefler = [
  { ad: "HTML", x: 22, y: 12 },
  { ad: "JavaScript", x: 16, y: 38 },
  { ad: "React", x: 68, y: 12 },
  { ad: "Next.js", x: 82, y: 62 },
  { ad: "Python", x: 86, y: 36 },
  { ad: "SQL", x: 26, y: 62 },
  { ad: "Docker", x: 50, y: 32 },
  { ad: "TypeScript", x: 54, y: 60 },
];

type Faz = "hedefle" | "ucus" | "patlama";

export default function RoketSahnesi() {
  const t = useCeviri();
  const [idx, setIdx] = useState(0);
  const [faz, setFaz] = useState<Faz>("hedefle");

  useEffect(() => {
    setFaz("hedefle");
    const son = idx === hedefler.length - 1;
    const t1 = setTimeout(() => setFaz("ucus"), 700);
    const t2 = setTimeout(() => setFaz("patlama"), 1550);
    const t3 = setTimeout(() => setIdx(son ? 0 : idx + 1), 1550 + (son ? 2000 : 900));
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [idx]);

  const h = hedefler[idx];
  const sayi = idx + (faz === "patlama" ? 1 : 0);
  const bitti = sayi === hedefler.length;

  /* Roketin burnunu hedefe çeviren açı */
  const dx = ((h.x - BASE.x) / 100) * W;
  const dy = ((h.y - BASE.y) / 100) * H;
  const aci = (Math.atan2(dx, -dy) * 180) / Math.PI;

  const konum = faz === "hedefle" ? BASE : h;

  return (
    <div
      className={`${styles.sahne} ${faz === "patlama" ? styles.sarsil : ""}`}
      aria-hidden="true"
    >
      {/* Nişan çizgisi */}
      <svg
        className={`${styles.nisan} ${faz === "hedefle" ? styles.nisanAcik : ""}`}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <line x1={BASE.x} y1={BASE.y} x2={h.x} y2={h.y} />
      </svg>

      {/* Hedefler */}
      {hedefler.map((oge, i) => {
        const vuruldu = i < idx || (i === idx && faz === "patlama");
        const nisanda = i === idx && faz !== "patlama";
        return (
          <div
            key={oge.ad}
            className={styles.hedef}
            style={{ left: `${oge.x}%`, top: `${oge.y}%` }}
          >
            <span
              className={`${styles.chip} ${vuruldu ? styles.vuruldu : ""} ${
                nisanda ? styles.nisanda : ""
              }`}
              style={{ animationDelay: `${-i * 0.9}s` }}
            >
              {t(vuruldu ? "✓ " : "")}
              {t(oge.ad)}
            </span>
          </div>
        );
      })}

      {/* Patlama */}
      {faz === "patlama" && (
        <div
          key={idx}
          className={styles.patlama}
          style={{ left: `${h.x}%`, top: `${h.y}%` }}
        >
          <span className={styles.parlama}></span>
          <span className={styles.halka}></span>
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={styles.parca}
              style={{ "--a": `${i * 36}deg` } as CSSProperties}
            ></span>
          ))}
          <span className={styles.yukselen}>{t("vuruldu")}</span>
        </div>
      )}

      {/* Roket */}
      <div
        className={`${styles.roket} ${faz === "ucus" ? styles.ucus : ""} ${
          faz === "patlama" ? styles.gizli : ""
        }`}
        style={{
          left: `${konum.x}%`,
          top: `${konum.y}%`,
          transform: `translate(-50%, -30%) rotate(${aci}deg)`,
        }}
      >
        <svg viewBox="0 0 40 100" className={styles.roketSvg}>
          <defs>
            <linearGradient id="roketAlev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fde68a" />
              <stop offset="0.5" stopColor="#fb923c" />
              <stop offset="1" stopColor="#f43f5e" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className={styles.alev} d="M13 60 Q20 104 27 60Z" fill="url(#roketAlev)" />
          <path d="M10 42 L1 64 L11 57Z" fill="#a78bfa" />
          <path d="M30 42 L39 64 L29 57Z" fill="#a78bfa" />
          <path d="M20 2 C31 16 32 36 30 58 L10 58 C8 36 9 16 20 2Z" fill="#e2e8f0" />
          <path d="M20 2 C24 8 27 14 28.5 21 L11.5 21 C13 14 16 8 20 2Z" fill="#f43f5e" />
          <circle cx="20" cy="33" r="5.5" fill="#0b1020" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      </div>

      {/* Rampa */}
      <div className={styles.rampa}></div>

      {/* Durum satırı */}
      <div className={styles.durum}>
        {bitti ? (
          <span className={styles.durumTamam}>{t("$ derleme başarılı ✓")}</span>
        ) : (
          <>
            {t("$ hedef:")}{" "}{t(h.ad.toLowerCase())}{" "}
            <span className={styles.sayac}>
              [{t(sayi)}/{t(hedefler.length)}]
            </span>
          </>
        )}
      </div>
    </div>
  );
}