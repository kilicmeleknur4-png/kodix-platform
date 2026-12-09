// DOSYA YOLU: app/tercihBetigi.ts
// app/tercihBetigi.ts
// "use client" OLMAYAN dosya: app/layout.tsx (sunucu bileşeni) buradan içe aktarır.

export const TEMA_KEY = "tercih:tema";
export const DIL_KEY = "tercih:dil";

/**
 * Sayfa ilk açılırken yanlış temanın bir an görünmemesi için
 * app/layout.tsx içindeki <head>'e konan küçük betik.
 */
export const TERCIH_BETIGI = `(function(){try{var t=localStorage.getItem("${TEMA_KEY}")==="acik"?"acik":"koyu";var v=localStorage.getItem("${DIL_KEY}");var d=(v==="en"||v==="fr")?v:"tr";document.documentElement.dataset.tema=t;document.documentElement.lang=d;}catch(e){}})();`;