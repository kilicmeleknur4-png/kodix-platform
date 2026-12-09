// DOSYA YOLU: components/footer.tsx
"use client";

import Link from "next/link";
import { useTercihler } from "@/app/tercihler";

const METIN = {
  tr: {
    aciklama: "Geleceğin yazılımcılarını yetiştiren modern eğitim platformu. Kodlamayı keşfet, kariyerini şekillendir.",
    konum: "Pendik, İstanbul / Türkiye",
    haklar: "© 2026 Kodix. Tüm hakları saklıdır.",
    gizlilik: "Gizlilik",
    sartlar: "Şartlar",
    iletisim: "İletişim",
    gruplar: [
      {
        baslik: "Kurumsal",
        linkler: [
          { ad: "Hakkımızda", href: "/hakkimizda" },
          { ad: "Blog", href: "/blog" },
          { ad: "İletişim", href: "/iletisim" },
        ],
      },
      {
        baslik: "Keşfedin",
        linkler: [
          { ad: "Kurslar", href: "/kurslar" },
          { ad: "Eğitmenler", href: "/egitmenler" },
        ],
      },
      {
        baslik: "Destek",
        linkler: [
          { ad: "Yardım ve Destek", href: "/yardim" },
          { ad: "Gizlilik Politikası", href: "/gizlilik" },
          { ad: "Şartlarımız", href: "/sartlar" },
        ],
      },
    ],
  },
  en: {
    aciklama: "A modern learning platform raising the developers of the future. Discover coding, shape your career.",
    konum: "Pendik, Istanbul / Türkiye",
    haklar: "© 2026 Kodix. All rights reserved.",
    gizlilik: "Privacy",
    sartlar: "Terms",
    iletisim: "Contact",
    gruplar: [
      {
        baslik: "Company",
        linkler: [
          { ad: "About Us", href: "/hakkimizda" },
          { ad: "Blog", href: "/blog" },
          { ad: "Contact", href: "/iletisim" },
        ],
      },
      {
        baslik: "Explore",
        linkler: [
          { ad: "Courses", href: "/kurslar" },
          { ad: "Instructors", href: "/egitmenler" },
        ],
      },
      {
        baslik: "Support",
        linkler: [
          { ad: "Help & Support", href: "/yardim" },
          { ad: "Privacy Policy", href: "/gizlilik" },
          { ad: "Terms of Use", href: "/sartlar" },
        ],
      },
    ],
  },
  fr: {
    aciklama: "Une plateforme d’apprentissage moderne qui forme les développeurs de demain. Découvre le code, construis ta carrière.",
    konum: "Pendik, Istanbul / Turquie",
    haklar: "© 2026 Kodix. Tous droits réservés.",
    gizlilik: "Confidentialité",
    sartlar: "Conditions",
    iletisim: "Contact",
    gruplar: [
      {
        baslik: "Entreprise",
        linkler: [
          { ad: "À propos", href: "/hakkimizda" },
          { ad: "Blog", href: "/blog" },
          { ad: "Contact", href: "/iletisim" },
        ],
      },
      {
        baslik: "Découvrir",
        linkler: [
          { ad: "Cours", href: "/kurslar" },
          { ad: "Formateurs", href: "/egitmenler" },
        ],
      },
      {
        baslik: "Assistance",
        linkler: [
          { ad: "Aide et assistance", href: "/yardim" },
          { ad: "Politique de confidentialité", href: "/gizlilik" },
          { ad: "Conditions d’utilisation", href: "/sartlar" },
        ],
      },
    ],
  },
};

export default function Footer() {
  const { dil } = useTercihler();
  const m = METIN[dil];
  const gruplar = m.gruplar;

  return (
    <footer className="mt-20 bg-(--footer-zemin) text-white border-t border-white/10">
      <div className="mx-auto max-w-6xl px-8 py-12">
        {/* Üst Alan: Marka / İletişim Özeti ve Menü Sütunları Yan Yana */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          
          {/* Sol Sütun: Marka ve İletişim Bilgileri (2 kolon genişlik kaplar) */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="text-2xl font-black tracking-tight text-white hover:opacity-90 inline-block">
              Kodix
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              {m.aciklama}
            </p>
            <div className="text-xs text-slate-400 space-y-1.5 pt-2">
              <p className="flex items-center gap-2">📍 {m.konum}</p>
              <p>
                <a 
                  href="mailto:kilicmeleknur4@gmail.com" 
                  className="flex items-center gap-2 hover:text-white transition-colors underline decoration-slate-600 hover:decoration-white"
                >
                  ✉️ kilicmeleknur4@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Sağ Sütunlar: Dinamik Menü Grupları (3 kolon genişlik kaplar) */}
          <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-6">
            {gruplar.map((g) => (
              <div key={g.baslik} className="space-y-3">
                <h4 className="text-xs font-bold tracking-wider uppercase text-indigo-400">{g.baslik}</h4>
                <ul className="space-y-2 text-sm text-slate-300">
                  {g.linkler.map((l) => (
                    <li key={l.ad}>
                      <Link 
                        href={l.href} 
                        className="transition-colors hover:text-white hover:underline"
                      >
                        {l.ad}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>

        {/* En Alt Kısım: Telif ve Küçük İbareler */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>{m.haklar}</p>
          <div className="flex gap-6">
            <Link href="/gizlilik" className="hover:text-slate-300 transition-colors">{m.gizlilik}</Link>
            <Link href="/sartlar" className="hover:text-slate-300 transition-colors">{m.sartlar}</Link>
            <Link href="/iletisim" className="hover:text-slate-300 transition-colors">{m.iletisim}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}