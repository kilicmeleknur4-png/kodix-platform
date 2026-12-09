// DOSYA YOLU: app/gizlilik/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";

export default function GizlilikPage() {
  const t = useCeviri();
  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">{t("Yasal")}</span>
          <h1 className="text-4xl font-extrabold tracking-tight">{t("Gizlilik Politikası")}</h1>
          <p className="text-slate-400 text-sm">{t("Son Güncelleme Tarihi: 15 Ekim 2026")}</p>
        </div>
        
        <div className="space-y-6 text-slate-300 text-sm leading-relaxed bg-[#1e1e2f] p-8 rounded-2xl border border-white/10 shadow-xl">
          <p>{t("Kodix olarak veri gizliliğinize ve güvenliğinize büyük önem veriyoruz. Bu Gizlilik Politikası, platformumuzu kullandığınızda kişisel verilerinizin nasıl toplandığını, saklandığını ve korunduğunu açıklar.")}</p>
          
          <h2 className="text-lg font-bold text-white pt-4">{t("1. Topladığımız Bilgiler")}</h2>
          <p>{t("Platformumuza kayıt olurken ad-soyad, e-posta adresi gibi temel üyelik bilgilerini topluyoruz. Ayrıca eğitimler sırasındaki ilerleme verileriniz deneyiminizi geliştirmek için kaydedilir.")}</p>
          
          <h2 className="text-lg font-bold text-white pt-4">{t("2. Bilgilerin Kullanım Amacı")}</h2>
          <p>{t("Toplanan veriler yalnızca hesap yönetimi, size özel içerik sunulması, platform güvenliğinin sağlanması ve bilgilendirme e-postalarının iletilmesi amacıyla kullanılır. Bilgileriniz asla üçüncü şahıslarla satılmaz.")}</p>
          
          <h2 className="text-lg font-bold text-white pt-4">{t("3. Çerezler (Cookies)")}</h2>
          <p>{t("Oturumunuzu açık tutmak ve site performansını analiz etmek amacıyla çerez teknolojilerinden faydalanmaktayız. Tarayıcı ayarlarınızdan çerezleri dilediğiniz zaman devre dışı bırakabilirsiniz.")}</p>

          <h2 className="text-lg font-bold text-white pt-4">{t("4. İletişim")}</h2>
          <p>{t("Gizlilik politikamızla ilgili her türlü soru için destek@kodix.com adresi üzerinden bizimle iletişime geçebilirsiniz.")}</p>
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