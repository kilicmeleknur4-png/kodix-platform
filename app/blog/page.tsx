// DOSYA YOLU: app/blog/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useState } from "react";

const yazilar = [
  {
    id: "1",
    baslik: "Next.js 15 ile Modern Web Geliştirme ve Performans İpuçları",
    tarih: "14 Ekim 2026",
    kategori: "Yazılım",
    sure: "5 dk okuma",
    ozet: "App Router mimarisinin sunduğu avantajlar, sunucu bileşenleri (Server Components) ve optimizasyon teknikleri.",
    detay: "Next.js, modern web uygulamaları geliştirmek için günümüzdeki en güçlü React tabanlı çatıların başında gelmektedir. App Router mimarisi ile birlikte sunucu bileşenleri varsayılan olarak gelmekte ve bu da web sitelerinin yüklenme hızını inanılmaz derecede artırmaktadır. Bu makalede, Next.js 15 ile gelen yenilikleri, önbellekleme mekanizmalarındaki güncellemeleri ve büyük ölçekli projelerde performans optimizasyonunu nasıl yapabileceğinizi ele alıyoruz."
  },
  {
    id: "2",
    baslik: "Tailwind CSS ile Hızlı ve Tutarlı Arayüz Tasarımı",
    tarih: "10 Ekim 2026",
    kategori: "Tasarım",
    sure: "4 dk okuma",
    ozet: "Utility-first yaklaşımıyla büyük ölçekli projelerde nasıl hızlı UI bileşenleri inşa edebileceğinizi keşfedin.",
    detay: "Tailwind CSS, geleneksel CSS yazma alışkanlıklarını kökten değiştirerek 'utility-first' bir yaklaşım sunar. Stil dosyaları arasında kaybolmadan, doğrudan HTML/TSX etiketleri üzerinden esnek ve modern tasarımlar ortaya çıkarabilirsiniz. Bu yazıda, tasarım tutarlılığını sağlamak için renk paletlerinin nasıl yapılandırılması gerektiğini ve responsive tasarım pratiklerini inceledik."
  },
  {
    id: "3",
    baslik: "Yazılıma Nereden Başlamalı? 2026 Yol Haritası",
    tarih: "02 Ekim 2026",
    kategori: "Kariyer",
    sure: "7 dk okuma",
    ozet: "Sıfırdan ileri seviyeye yazılım dünyasına adım atmak isteyenler için en güncel dil ve teknoloji rehberi.",
    detay: "Yazılıma adım atmak isteyenlerin kafasını en çok karıştıran şey 'Hangi dille başlamalıyım?' sorusudur. 2026 yılında en çok talep gören teknolojiler, temel programlama mantığından web geliştirme temellerine kadar uzanan geniş bir yelpazeyi kapsar. Bu rehberde; HTML, CSS, JavaScript üçlüsünden başlayarak modern framework'lere geçiş sürecini ve püf noktalarını paylaştık."
  },
];

export default function BlogPage() {
  const t = useCeviri();
  // Hangi yazının açık olduğunu tutan state (ID bazlı)
  const [acikYazilar, setAcikYazilar] = useState<{ [key: string]: boolean }>({});

  const toggleYazi = (id: string) => {
    setAcikYazilar((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-16">
      <div className="mx-auto max-w-4xl space-y-12">
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">{t("Kodix Blog")}</span>
          <h1 className="text-4xl font-extrabold tracking-tight">{t("Yazılım ve Teknoloji Dünyası")}</h1>
          <p className="text-slate-400 text-lg">{t("En güncel makaleler, rehberler ve ipuçlarıyla bilgini taze tut.")}</p>
        </div>
        
        <div className="grid gap-6">
          {yazilar.map((y) => {
            const isAcik = acikYazilar[y.id];
            return (
              <div key={y.id} className="p-8 bg-[#1e1e2f] rounded-2xl border border-white/10 hover:border-indigo-500/50 transition-all space-y-4 shadow-xl">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full font-medium">{t(y.kategori)}</span>
                  <span>{t(y.tarih)} • {t(y.sure)}</span>
                </div>
                
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  {t(y.baslik)}
                </h2>
                
                <p className="text-slate-300 leading-relaxed">
                  {t(y.ozet)}
                </p>

                {/* Butona basıldığında açılan uzun detay kısmı */}
                {isAcik && (
                  <div className="pt-2 text-slate-300 leading-relaxed border-t border-white/10 mt-4 animate-fadeIn">
                    <p>{t(y.detay)}</p>
                  </div>
                )}
                
                <div className="pt-2">
                  <button 
                    onClick={() => toggleYazi(y.id)} 
                    className="text-indigo-400 font-semibold text-sm hover:underline inline-flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
                  >
                    {t(isAcik ? "← Daha Az Göster" : "Devamını Oku →")}
                  </button>
                </div>
              </div>
            );
          })}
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