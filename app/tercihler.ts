// DOSYA YOLU: app/tercihler.ts
// app/tercihler.ts
// Tema (koyu/açık) ve dil (tr/en/fr) tercihleri.
// Tercihler localStorage'da tutulur ve <html> etiketine yazılır:
//   <html data-tema="koyu|acik" lang="tr|en">
// Böylece her sayfanın CSS'i [data-tema="acik"] ile açık temayı yakalayabilir.
"use client";

import { useEffect, useState } from "react";
import { DIL_KEY, TEMA_KEY } from "./tercihBetigi";

export type Tema = "koyu" | "acik";
export type Dil = "tr" | "en" | "fr";
export const TERCIH_OLAYI = "tercih-degisti";

export function temaOku(): Tema {
  if (typeof window === "undefined") return "koyu";
  try {
    return localStorage.getItem(TEMA_KEY) === "acik" ? "acik" : "koyu";
  } catch {
    return "koyu";
  }
}

export function dilOku(): Dil {
  if (typeof window === "undefined") return "tr";
  try {
    const kayitli = localStorage.getItem(DIL_KEY);
    return kayitli === "en" || kayitli === "fr" ? kayitli : "tr";
  } catch {
    return "tr";
  }
}

/** Kayıtlı tercihleri <html> etiketine uygular. */
export function tercihleriUygula() {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.tema = temaOku();
  document.documentElement.lang = dilOku();
}

export function temaAyarla(tema: Tema) {
  try {
    localStorage.setItem(TEMA_KEY, tema);
  } catch {
    /* yoksay */
  }
  tercihleriUygula();
  window.dispatchEvent(new Event(TERCIH_OLAYI));
}

export function dilAyarla(dil: Dil) {
  try {
    localStorage.setItem(DIL_KEY, dil);
  } catch {
    /* yoksay */
  }
  tercihleriUygula();
  window.dispatchEvent(new Event(TERCIH_OLAYI));
}

/** Bileşenlerde: const { tema, dil } = useTercihler(); */
export function useTercihler() {
  const [tema, setTema] = useState<Tema>("koyu");
  const [dil, setDil] = useState<Dil>("tr");

  useEffect(() => {
    function yenile() {
      setTema(temaOku());
      setDil(dilOku());
    }

    tercihleriUygula();
    yenile();

    window.addEventListener(TERCIH_OLAYI, yenile);
    window.addEventListener("storage", yenile); // başka sekmede değişirse
    return () => {
      window.removeEventListener(TERCIH_OLAYI, yenile);
      window.removeEventListener("storage", yenile);
    };
  }, []);

  return { tema, dil, temaAyarla, dilAyarla };
}