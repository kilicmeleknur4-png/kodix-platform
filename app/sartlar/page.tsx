// DOSYA YOLU: app/sartlar/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";

export default function SartlarPage() {
  const t = useCeviri();
  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">{t("Yasal")}</span>
          <h1 className="text-4xl font-extrabold tracking-tight">{t("Kullanım Şartları ve Koşulları")}</h1>
          <p className="text-slate-400 text-sm">{t("Son Güncelleme Tarihi: 15 Ekim 2026")}</p>
        </div>
        
        <div className="space-y-6 text-slate-300 text-sm leading-relaxed bg-[#1e1e2f] p-8 rounded-2xl border border-white/10 shadow-xl">
          <p>{t("Kodix platformuna üye olarak veya hizmetlerimizi kullanarak aşağıdaki kullanım şartlarını ve kurallarını eksiksiz kabul etmiş sayılırsınız.")}</p>
          
          <h2 className="text-lg font-bold text-white pt-4">{t("1. Hesap Oluşturma ve Güvenlik")}</h2>
          <p>{t("Hesap açarken verdiğiniz bilgilerin doğruluğundan ve hesap güvenliğinizden (şifre gizliliği vb.) tamamen siz sorumlusunuz. Başkasına ait bilgilerle hesap oluşturulması yasaktır.")}</p>
          
          <h2 className="text-lg font-bold text-white pt-4">{t("2. Fikri Mülkiyet Hakları")}</h2>
          <p>{t("Kodix üzerinde yer alan tüm video içerikleri, kod örnekleri, metinler, görseller ve tasarımlar telif hakları ile korunmaktadır. İzinsiz kopyalanamaz, çoğaltılamaz veya ticari amaçla paylaşılamaz.")}</p>
          
          <h2 className="text-lg font-bold text-white pt-4">{t("3. Hizmet Değişiklikleri")}</h2>
          <p>{t("Kodix, platform üzerindeki kurs içeriklerini, fiyatlandırmaları ve özellikleri önceden haber vermeksizin güncelleme veya değiştirme hakkını saklı tutar.")}</p>

          <h2 className="text-lg font-bold text-white pt-4">{t("4. Sorumluluk Sınırları")}</h2>
          <p>{t("Platformun kesintisiz veya hatasız çalışması için azami gayret gösterilmesine rağmen, teknik aksaklıklardan doğabilecek geçici kesintilerden Kodix sorumlu tutulamaz.")}</p>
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