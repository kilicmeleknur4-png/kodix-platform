// DOSYA YOLU: app/yardim/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";

const sorular = [
  {
    soru: "Kurslara nasıl kayıt olabilirim?",
    cevap: "Keşfedin menüsünden 'Kurslar' sayfasına giderek dilediğin eğitimi seçebilir, kayıt ol butonuna basarak hemen öğrenmeye başlayabilirsin."
  },
  {
    soru: "Eğitimleri tamamladığımda sertifika alıyor muyung?",
    cevap: "Evet! Kurs içerisindeki tüm dersleri ve bitirme projelerini başarıyla tamamladığında hesabına tanımlanan dijital sertifikayı indirebilirsin."
  },
  {
    soru: "Şifremi unuttum, nasıl sıfırlayabilirim?",
    cevap: "Giriş yap ekranında bulunan 'Şifremi Unuttum' bağlantısına tıklayarak e-posta adresine sıfırlama bağlantısı gönderebilirsin."
  },
  {
    soru: "Ödemelerde hangi kartlar geçerlidir?",
    cevap: "Tüm yerli ve yabancı Visa, Mastercard ve Troy logolu kredi/banka kartları ile güvenle ödeme yapabilirsin."
  }
];

export default function YardimPage() {
  const t = useCeviri();
  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-16">
      <div className="mx-auto max-w-3xl space-y-12">
        <div className="space-y-3 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">{t("Yardım Merkezi")}</span>
          <h1 className="text-4xl font-extrabold tracking-tight">{t("Sana Nasıl Yardımcı Olabiliriz?")}</h1>
          <p className="text-slate-400">{t("En sık sorulan soruların yanıtlarını aşağıda bulabilirsin.")}</p>
        </div>

        <div className="space-y-4">
          {sorular.map((item, i) => (
            <div key={i} className="p-6 bg-[#1e1e2f] rounded-2xl border border-white/10 space-y-2 shadow-md">
              <h3 className="text-lg font-bold text-white flex items-center gap-3">
                <span className="text-indigo-400">#</span> {t(item.soru)}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed pl-6">{t(item.cevap)}</p>
            </div>
          ))}
        </div>

        {/* Destek Ekibine Yaz Kutusu */}
        <div className="p-8 bg-indigo-950/40 border border-indigo-500/20 rounded-2xl text-center space-y-4 shadow-xl">
          <p className="text-slate-300 font-medium">{t("Hala aradığın cevabı bulamadın mı?")}</p>
          <div>
            <Link href="/iletisim" className="inline-block px-6 py-3 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/30">
              {t("Destek Ekibine Yaz")}
            </Link>
          </div>
        </div>

        {/* Alt Boşluk ve Düzenli Ana Sayfa Butonu */}
        <div className="pt-8 pb-12 flex justify-center">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all shadow-md"
          >
            {t("← Ana Sayfaya Dön")}
          </Link>
        </div>
      </div>
    </div>
  );
}