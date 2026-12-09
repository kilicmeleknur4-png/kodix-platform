// DOSYA YOLU: app/iletisim/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";

export default function IletisimPage() {
  const t = useCeviri();
  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-16">
      <div className="mx-auto max-w-5xl space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">{t("Bize Ulaşın")}</span>
          <h1 className="text-4xl font-extrabold tracking-tight">{t("Seninle İletişime Geçmek İçin Sabırsızlanıyoruz")}</h1>
          <p className="text-slate-400">{t("Soruların, önerilerin veya iş birliği taleplerin için bize her zaman yazabilirsin.")}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          {/* İletişim Bilgileri */}
          <div className="p-8 bg-[#1e1e2f] rounded-2xl border border-white/10 space-y-6 md:col-span-1">
            <h3 className="text-xl font-bold">{t("İletişim Bilgileri")}</h3>
            <div className="space-y-4 text-sm text-slate-300">
              <div>
                <strong className="block text-white mb-1">{t("E-posta")}</strong>
                <span>{t("kilicmeleknur4@gmail.com")}</span>
              </div>
              <div>
                <strong className="block text-white mb-1">{t("Merkez Ofis")}</strong>
                <span>{t("Pendik, İstanbul / Türkiye")}</span>
              </div>
              <div>
                <strong className="block text-white mb-1">{t("Çalışma Saatleri")}</strong>
                <span>{t("Pazartesi - Cuma: 09:00 - 18:00")}</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-8 bg-[#1e1e2f] rounded-2xl border border-white/10 md:col-span-2 space-y-6 shadow-xl">
            <h3 className="text-xl font-bold">{t("Mesaj Gönderin")}</h3>
            <form onSubmit={(e) => { e.preventDefault(); alert("Mesajınız başarıyla simüle edildi!"); }} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">{t("Adınız Soyadınız")}</label>
                  <input type="text" required className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500" placeholder={t("Ahmet Yılmaz")} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">{t("E-posta Adresiniz")}</label>
                  <input type="email" required className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500" placeholder={t("ahmet@ornek.com")} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">{t("Konu")}</label>
                <input type="text" required className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500" placeholder={t("Örn: Kurslar hakkında soru")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">{t("Mesajınız")}</label>
                <textarea rows={5} required className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500" placeholder={t("Mesajınızı detaylıca yazın...")}></textarea>
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-bold rounded-xl shadow-lg shadow-indigo-600/30">
                {t("Mesajı Gönder")}
              </button>
            </form>
          </div>
        </div>

        {/* Ana Sayfa Butonu */}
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