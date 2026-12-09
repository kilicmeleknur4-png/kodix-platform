export const TEMA_KEY = "tercih:tema";
export const DIL_KEY = "tercih:dil";

export const TERCIH_BETIGI = `(function(){try{var t=localStorage.getItem("${TEMA_KEY}")==="acik"?"acik":"koyu";var v=localStorage.getItem("${DIL_KEY}");var d=(v==="en"||v==="fr")?v:"tr";document.documentElement.dataset.tema=t;document.documentElement.lang=d;}catch(e){}})();`;