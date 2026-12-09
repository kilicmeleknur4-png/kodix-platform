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