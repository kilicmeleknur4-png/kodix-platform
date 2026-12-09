// DOSYA YOLU: app/ceviri.ts
// app/ceviri.ts
// Sayfalardaki metinleri seçili dile çevirir.
// Kullanım (bileşen içinde):  const t = useCeviri();  ...  {t("Kurslar")}
// Türkçe metin sözlükte (app/ceviriSozluk.ts) varsa seçili dildeki karşılığı gösterilir,
// yoksa Türkçe hali aynen kalır. Metin olmayan değerler (sayı, JSX) olduğu gibi döner.
"use client";

import { useTercihler } from "./tercihler";
import { EN, FR } from "./ceviriSozluk";

export function useCeviri() {
  const { dil } = useTercihler();
  return function t<T>(deger: T): T {
    if (dil === "tr" || typeof deger !== "string") return deger;
    const sozluk = dil === "fr" ? FR : EN;
    const ceviri = sozluk[deger] ?? sozluk[deger.trim()];
    return (ceviri ?? deger) as T;
  };
}