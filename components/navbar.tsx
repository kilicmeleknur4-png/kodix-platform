// DOSYA YOLU: components/navbar.tsx
// components/Navbar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTercihler, type Dil } from "../app/tercihler";
import TercihButonlari from "../app/TercihButonlari";
import {
  cikisYap as oturumuKapat,
  aktifKullanici,
  oturumuDogrula,
  Kullanici,
} from "../app/auth";

// Türkçe karakterleri esnek aramak için yardımcı fonksiyon
function metniTemizle(metin: string) {
  return metin
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

// Tüm Kurslar
const tumKurslarListesi = [
  { slug: "sifirdan-react", baslik: "Sıfırdan React", kategori: "Web Geliştirme", egitmen: "Ahmet Yılmaz" },
  { slug: "nextjs-full-stack", baslik: "Next.js ile Full-Stack Geliştirme", kategori: "Web Geliştirme", egitmen: "Zeynep Kaya" },
  { slug: "typescript-temelleri", baslik: "TypeScript Temelleri", kategori: "Programlama", egitmen: "Mert Demir" },
  { slug: "flutter-mobil-uygulama", baslik: "Flutter ile Mobil Uygulama Geliştirme", kategori: "Mobil Geliştirme", egitmen: "Elif Çelik" },
  { slug: "python-veri-analizi", baslik: "Python ile Veri Analizi ve Bilimi", kategori: "Veri Bilimi", egitmen: "Can Aydın" },
  { slug: "etik-hackleme", baslik: "Siber Güvenlik ve Etik Hackleme", kategori: "Siber Güvenlik", egitmen: "Burak Koç" },
  { slug: "ui-ux-web-tasarim", baslik: "UI/UX Web ve Arayüz Tasarımı", kategori: "Tasarım", egitmen: "Selin Arslan" },
  { slug: "nodejs-api-gelistirme", baslik: "Node.js ile Backend API Geliştirme", kategori: "Web Geliştirme", egitmen: "Emre Yıldız" },
  { slug: "ileri-javascript", baslik: "Modern ve İleri Seviye JavaScript", kategori: "Web Geliştirme", egitmen: "Kerem Tunç" },
  { slug: "docker-kubernetes", baslik: "Docker ve Kubernetes ile DevOps", kategori: "DevOps", egitmen: "Hakan Öztürk" },
  { slug: "unity-oyun-gelistirme", baslik: "Unity ile 3D Oyun Geliştirme", kategori: "Oyun", egitmen: "Deniz Aksoy" },
  { slug: "sql-veritabanlari", baslik: "SQL ve İlişkisel Veritabanı Yönetimi", kategori: "Veritabanı", egitmen: "Büşra Şahin" },
  { slug: "machine-learning", baslik: "Yapay Zeka ve Makine Öğrenmesi", kategori: "Yapay Zeka", egitmen: "Tarık Korkmaz" },
  { slug: "vuejs-giris", baslik: "Vue.js 3 ile Komponent Tabanlı Geliştirme", kategori: "Web Geliştirme", egitmen: "Aslı Güneş" },
  { slug: "c-sharp-programlama", baslik: "C# ile Nesne Yönelimli Programlama", kategori: "Programlama", egitmen: "Murat Yücel" },
  { slug: "figma-masterclass", baslik: "Figma ile Profesyonel Arayüz Tasarımı", kategori: "Tasarım", egitmen: "Gizem Kurt" },
  { slug: "go-dilinde-backend", baslik: "Go (Golang) ile Yüksek Performanslı Servisler", kategori: "Web Geliştirme", egitmen: "Serkan Çetin" },
  { slug: "swift-ios-gelistirme", baslik: "Swift ile iOS Mobil Uygulama", kategori: "Mobil Geliştirme", egitmen: "Cemre Polat" },
  { slug: "aws-bulut-bilisim", baslik: "AWS Bulut Bilişim Uzmanlık Eğitimi", kategori: "DevOps", egitmen: "Oğuzhan Demir" },
  { slug: "wordpress-web-sitesi", baslik: "Sıfırdan WordPress ve E-Ticaret", kategori: "Web Geliştirme", egitmen: "Melis Erdem" },
];

// Tüm Eğitmenler
const tumEgitmenlerListesi = [
  { baslik: "Ahmet Yılmaz", unvan: "Frontend Geliştirici" },
  { baslik: "Zeynep Kaya", unvan: "Yazılım Mimarı" },
  { baslik: "Mert Demir", unvan: "Kıdemli Yazılım Mühendisi" },
  { baslik: "Elif Çelik", unvan: "Mobil Geliştirici" },
  { baslik: "Can Aydın", unvan: "Data Scientist" },
  { baslik: "Burak Koç", unvan: "Siber Güvenlik Uzmanı" },
  { baslik: "Selin Arslan", unvan: "Product Designer" },
  { baslik: "Emre Yıldız", unvan: "Backend Developer" },
  { baslik: "Kerem Tunç", unvan: "Lead Frontend Engineer" },
  { baslik: "Hakan Öztürk", unvan: "Cloud Architect" },
  { baslik: "Deniz Aksoy", unvan: "Game Developer" },
  { baslik: "Büşra Şahin", unvan: "Database Administrator" },
  { baslik: "Tarık Korkmaz", unvan: "AI Researcher" },
  { baslik: "Aslı Güneş", unvan: "UI Developer" },
  { baslik: "Murat Yücel", unvan: "Software Consultant" },
  { baslik: "Gizem Kurt", unvan: "UX Lead" },
  { baslik: "Serkan Çetin", unvan: "Principal Engineer" },
  { baslik: "Cemre Polat", unvan: "iOS Developer" },
  { baslik: "Oğuzhan Demir", unvan: "Cloud Engineer" },
  { baslik: "Melis Erdem", unvan: "Webmaster" },
].map((e) => {
  const kurs = tumKurslarListesi.find((k) => k.egitmen === e.baslik);
  return {
    ...e,
    link: kurs ? `/egitmenler/${kurs.slug}` : "/egitmenler",
  };
});

// Arama çubuğu için havuz
const tumIcerikler = [
  ...tumKurslarListesi.map((k) => ({ baslik: k.baslik, tip: "Kurs", link: `/kurslar/${k.slug}` })),
  ...tumEgitmenlerListesi.map((e) => ({ baslik: e.baslik, tip: "Eğitmen", link: e.link })),
  { baslik: "Web Geliştirme", tip: "Kategori", link: "/kurslar" },
  { baslik: "Mobil Geliştirme", tip: "Kategori", link: "/kurslar" },
  { baslik: "Veri Bilimi", tip: "Kategori", link: "/kurslar" },
  { baslik: "Yapay Zeka", tip: "Kategori", link: "/kurslar" },
  { baslik: "Siber Güvenlik", tip: "Kategori", link: "/kurslar" },
  { baslik: "Oyun", tip: "Kategori", link: "/kurslar" },
];

/* ===================== Metinler (TR / EN) ===================== */
const METIN = {
  tr: {
    anaSayfa: "Ana Sayfa",
    kurslar: "Kurslar",
    egitmenler: "Eğitmenler",
    hakkimizda: "Hakkımızda",
    hizliErisim: "Hızlı Erişim",
    anasayfaPaneli: "Anasayfa Paneli",
    oneCikanEgitmenler: "Öne Çıkan Eğitmenler",
    tumKurslar: "Tüm Kurslar",
    tumEgitmenler: "Tüm Eğitmenler",
    kurumsal: "Kurumsal",
    bizKimiz: "Biz Kimiz?",
    misyon: "Misyon & Vizyon",
    araPlaceholder: "Ne öğrenmek istersin?",
    kursAra: "Kurs ara",
    sonucYok: "Aradığınız kriterlere uygun sonuç bulunamadı.",
    sepetim: "Sepetim",
    girisYap: "Giriş Yap",
    cikisYap: "Çıkış Yap",
    profilMenusu: "Profil menüsü",
    kursiyer: "Kursiyer",
    kullanici: "Kullanıcı",
    tip: { Kurs: "Kurs", Kategori: "Kategori", "Eğitmen": "Eğitmen" } as Record<string, string>,
    menu: {
      profil: "Profilim",
      ogrenim: "Öğrenim İçeriğim",
      sertifika: "Sertifikalarım",
      sepet: "Sepetim",
      istek: "İstek Listesi",
      odeme: "Ödeme Yöntemleri",
      gecmis: "Satın Alma Geçmişi",
    },
  },
  en: {
    anaSayfa: "Home",
    kurslar: "Courses",
    egitmenler: "Instructors",
    hakkimizda: "About Us",
    hizliErisim: "Quick Access",
    anasayfaPaneli: "Home Dashboard",
    oneCikanEgitmenler: "Featured Instructors",
    tumKurslar: "All Courses",
    tumEgitmenler: "All Instructors",
    kurumsal: "Company",
    bizKimiz: "Who We Are",
    misyon: "Mission & Vision",
    araPlaceholder: "What do you want to learn?",
    kursAra: "Search courses",
    sonucYok: "No results match your search.",
    sepetim: "My Cart",
    girisYap: "Log In",
    cikisYap: "Log Out",
    profilMenusu: "Profile menu",
    kursiyer: "Student",
    kullanici: "User",
    tip: { Kurs: "Course", Kategori: "Category", "Eğitmen": "Instructor" } as Record<string, string>,
    menu: {
      profil: "My Profile",
      ogrenim: "My Learning",
      sertifika: "My Certificates",
      sepet: "My Cart",
      istek: "Wishlist",
      odeme: "Payment Methods",
      gecmis: "Purchase History",
    },
  },
  fr: {
    anaSayfa: "Accueil",
    kurslar: "Cours",
    egitmenler: "Formateurs",
    hakkimizda: "À propos",
    hizliErisim: "Accès rapide",
    anasayfaPaneli: "Tableau d’accueil",
    oneCikanEgitmenler: "Formateurs à la une",
    tumKurslar: "Tous les cours",
    tumEgitmenler: "Tous les formateurs",
    kurumsal: "Entreprise",
    bizKimiz: "Qui sommes-nous ?",
    misyon: "Mission et vision",
    araPlaceholder: "Que veux-tu apprendre ?",
    kursAra: "Rechercher des cours",
    sonucYok: "Aucun résultat ne correspond à ta recherche.",
    sepetim: "Mon panier",
    girisYap: "Se connecter",
    cikisYap: "Se déconnecter",
    profilMenusu: "Menu du profil",
    kursiyer: "Étudiant",
    kullanici: "Utilisateur",
    tip: { Kurs: "Cours", Kategori: "Catégorie", "Eğitmen": "Formateur" } as Record<string, string>,
    menu: {
      profil: "Mon profil",
      ogrenim: "Mon apprentissage",
      sertifika: "Mes certificats",
      sepet: "Mon panier",
      istek: "Liste de souhaits",
      odeme: "Moyens de paiement",
      gecmis: "Historique d’achats",
    },
  },
};

// Kategori adlarının İngilizce karşılıkları (kurs adları olduğu gibi kalır)
const KATEGORI_EN: Record<string, string> = {
  "Web Geliştirme": "Web Development",
  "Programlama": "Programming",
  "Mobil Geliştirme": "Mobile Development",
  "Veri Bilimi": "Data Science",
  "Siber Güvenlik": "Cyber Security",
  "Tasarım": "Design",
  "DevOps": "DevOps",
  "Oyun": "Game Development",
  "Veritabanı": "Databases",
  "Yapay Zeka": "Artificial Intelligence",
};

const KATEGORI_FR: Record<string, string> = {
  "Web Geliştirme": "Développement web",
  "Programlama": "Programmation",
  "Mobil Geliştirme": "Développement mobile",
  "Veri Bilimi": "Science des données",
  "Siber Güvenlik": "Cybersécurité",
  "Tasarım": "Design",
  "DevOps": "DevOps",
  "Oyun": "Développement de jeux",
  "Veritabanı": "Bases de données",
  "Yapay Zeka": "Intelligence artificielle",
};

function kategoriAdi(kategori: string, dil: Dil) {
  if (dil === "en") return KATEGORI_EN[kategori] ?? kategori;
  if (dil === "fr") return KATEGORI_FR[kategori] ?? kategori;
  return kategori;
}

type MenuAnahtari = keyof (typeof METIN)["tr"]["menu"];

type MenuLinki = {
  anahtar: MenuAnahtari;
  href: string;
};

// Her menü satırı hesabım sayfasındaki kendi sekmesine gider
const menuler: MenuLinki[][] = [
  [
    { anahtar: "profil", href: "/hesabim?sekme=profil" },
    { anahtar: "ogrenim", href: "/hesabim?sekme=ogrenim" },
    { anahtar: "sertifika", href: "/hesabim?sekme=sertifika" },
    { anahtar: "sepet", href: "/sepet" },
    { anahtar: "istek", href: "/hesabim?sekme=istek" },
  ],
  [
    { anahtar: "odeme", href: "/hesabim?sekme=odeme" },
    { anahtar: "gecmis", href: "/hesabim?sekme=gecmis" },
  ],
];

// Görünecek adı belirler: kayıtlı ad varsa o, yoksa e-postanın @ öncesi, yoksa "Kullanıcı".
function gorunenAdiBul(kullanici: Kullanici, yedek = "Kullanıcı"): string {
  const ad = kullanici.ad?.trim();
  if (ad && ad !== "Kullanıcı") return ad;
  if (kullanici.email) return kullanici.email.split("@")[0];
  return yedek;
}

function bas(ad: string) {
  const harfler = ad
    .split(" ")
    .filter(Boolean)
    .map((k) => k[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return harfler || "K";
}

function sepetAnahtari() {
  if (typeof window === "undefined") return "kurslar:sepet:misafir";
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `kurslar:sepet:${email || "misafir"}`;
}

/* ===================== Logo ===================== */
function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <svg width="34" height="34" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="10" fill="url(#paint0_linear)" />
        <path
          d="M10 11L15 16L10 21M17 21H22"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="paint0_linear" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F46E5" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>
      <span
        style={{
          fontWeight: 800,
          fontSize: "1.35rem",
          letterSpacing: "-0.5px",
          color: "var(--tm-ffffff-0f172a)",
          fontFamily: "inherit",
        }}
      >
        kod<span style={{ color: "#6366f1" }}>ix</span>
      </span>
    </div>
  );
}

/* ===================== Profil Menüsü ===================== */
function ProfilMenu({ kullanici }: { kullanici: Kullanici }) {
  const [acik, setAcik] = useState(false);
  const kapRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { dil } = useTercihler();
  const m = METIN[dil];
  const gorunenAd = gorunenAdiBul(kullanici, m.kullanici);

  useEffect(() => {
    // "click" kullanıyoruz: link tıklaması tamamlandıktan sonra çalışır
    function disTik(e: MouseEvent) {
      if (kapRef.current && !kapRef.current.contains(e.target as Node)) {
        setAcik(false);
      }
    }

    function tus(e: KeyboardEvent) {
      if (e.key === "Escape") setAcik(false);
    }

    document.addEventListener("click", disTik);
    document.addEventListener("keydown", tus);

    return () => {
      document.removeEventListener("click", disTik);
      document.removeEventListener("keydown", tus);
    };
  }, []);

  function git(href: string) {
  setAcik(false);
  window.location.href = href;
}
  async function cikisYap() {
    setAcik(false);
    await oturumuKapat();
    router.push("/giris");
  }

  return (
    <div className="pm-kap" ref={kapRef}>
      <button
        type="button"
        className="pm-avatar-btn"
        onClick={() => setAcik((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={acik}
        aria-label={m.profilMenusu}
      >
        {bas(gorunenAd)}
      </button>

      {acik && (
        <div className="pm-menu" role="menu">
          <div className="pm-ust">
            <div className="pm-avatar-buyuk" aria-hidden="true">
              {bas(gorunenAd)}
            </div>

            <div className="pm-bilgi">
              <div className="pm-ad">{gorunenAd}</div>
              <div className="pm-email">{kullanici.email}</div>
              <span className="pm-rol">{m.kursiyer}</span>
            </div>
          </div>

          {menuler.map((bolum, i) => (
            <div key={i} className="pm-bolum">
              {bolum.map((l) => (
                <Link
                  key={l.href + l.anahtar}
                  href={l.href}
                  className="pm-link"
                  role="menuitem"
                  onClick={(e) => {
                    // Ctrl/Cmd ile yeni sekmede açmaya izin ver
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    git(l.href);
                  }}
                >
                  {m.menu[l.anahtar]}
                </Link>
              ))}
            </div>
          ))}

          <div className="pm-bolum">
            <button
              type="button"
              className="pm-link pm-cikis"
              role="menuitem"
              onClick={cikisYap}
            >
              {m.cikisYap}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ========================= Navbar ========================= */
export default function Navbar() {
  const [kullanici, setKullanici] = useState<Kullanici | null>(null);
  const [aramaMetni, setAramaMetni] = useState("");
  const [aramaAcik, setAramaAcik] = useState(false);
  const [sepetSayisi, setSepetSayisi] = useState(0);
  const aramaRef = useRef<HTMLDivElement>(null);
  const { dil } = useTercihler();
  const m = METIN[dil];

  useEffect(() => {
    function sepetiGuncelle() {
      try {
        const kayitli = localStorage.getItem(sepetAnahtari());
        if (kayitli) {
          const parsed = JSON.parse(kayitli);
          if (Array.isArray(parsed)) {
            setSepetSayisi(parsed.length);
            return;
          }
        }
        setSepetSayisi(0);
      } catch {
        setSepetSayisi(0);
      }
    }

    function guncelle() {
      setKullanici(aktifKullanici() ?? null);
      sepetiGuncelle();
    }

    function disTikla(e: MouseEvent) {
      if (aramaRef.current && !aramaRef.current.contains(e.target as Node)) {
        setAramaAcik(false);
      }
    }

    guncelle();
    // Önbellekteki kullanıcı bilgisini sunucuyla doğrula (rol/ad sunucudan gelir).
    void oturumuDogrula();

    window.addEventListener("auth-degisti", guncelle);
    window.addEventListener("sepet-degisti", sepetiGuncelle);
    window.addEventListener("storage", sepetiGuncelle);
    document.addEventListener("click", disTikla);

    return () => {
      window.removeEventListener("auth-degisti", guncelle);
      window.removeEventListener("sepet-degisti", sepetiGuncelle);
      window.removeEventListener("storage", sepetiGuncelle);
      document.removeEventListener("click", disTikla);
    };
  }, []);

  const temizArama = metniTemizle(aramaMetni);
  const filtrelenmisSonuclar =
    temizArama === ""
      ? []
      : tumIcerikler.filter(
          (item) =>
            metniTemizle(item.baslik).includes(temizArama) ||
            metniTemizle(kategoriAdi(item.baslik, "en")).includes(temizArama) ||
            metniTemizle(kategoriAdi(item.baslik, "fr")).includes(temizArama) ||
            metniTemizle(item.tip).includes(temizArama) ||
            metniTemizle(m.tip[item.tip] ?? "").includes(temizArama)
        );

  return (
    <header className="nb-header">
      <style>{`
        .nb-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 16px 28px;
          padding: 16px 36px;
          background: #0d0f18;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          color: white;
          position: sticky;
          top: 0;
          z-index: 9999;
          isolation: isolate;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .nb-marka { display: flex; align-items: center; text-decoration: none; }

        .nb-nav { display: flex; gap: 28px; align-items: center; }
        .nb-nav-item { position: relative; }

        .nb-nav-link {
          color: #cbd5e1;
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          padding: 8px 0;
          display: inline-block;
          transition: color 0.2s;
        }
        .nb-nav-link:hover { color: #ffffff; }

        .nb-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          width: 300px;
          background: #121522;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
          padding: 10px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(10px);
          transition: all 0.2s ease;
          z-index: 10;
          max-height: 360px;
          overflow-y: auto;
        }
        .nb-dropdown::-webkit-scrollbar { width: 6px; }
        .nb-dropdown::-webkit-scrollbar-track { background: transparent; }
        .nb-dropdown::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.15); border-radius: 999px; }

        .nb-nav-item:hover .nb-dropdown {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .nb-dropdown-title {
          font-size: 0.72rem;
          font-weight: 700;
          color: #818cf8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 8px 12px 4px;
        }

        .nb-dropdown-item {
          display: block;
          padding: 10px 12px;
          border-radius: 8px;
          color: #cbd5e1;
          text-decoration: none;
          font-size: 0.9rem;
          transition: background 0.15s, color 0.15s;
        }
        .nb-dropdown-item:hover { background: rgba(99, 102, 241, 0.12); color: white; }
        .nb-dropdown-item small { display: block; color: #94a3b8; font-size: 0.75rem; margin-top: 2px; }

        .nb-arama { position: relative; flex: 1; min-width: 200px; max-width: 440px; }

        .nb-arama-ikon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }

        .nb-arama-input {
          width: 100%;
          padding: 10px 16px 10px 42px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.04);
          color: white;
          font-size: 0.92rem;
          font-family: inherit;
          box-sizing: border-box;
          transition: background 0.2s, border-color 0.2s;
        }
        .nb-arama-input::placeholder { color: #94a3b8; }
        .nb-arama-input:focus { outline: none; border-color: #6366f1; background: rgba(255, 255, 255, 0.07); }

        .nb-arama-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #121522;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
          z-index: 10;
          max-height: 320px;
          overflow-y: auto;
          margin-top: 8px;
        }

        .nb-arama-sonuc {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 18px;
          color: #e2e8f0;
          text-decoration: none;
          font-size: 0.9rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          transition: background 0.15s;
        }
        .nb-arama-sonuc:hover { background: rgba(99, 102, 241, 0.1); color: white; }

        .nb-arama-tip { font-size: 0.72rem; padding: 3px 9px; border-radius: 999px; font-weight: 600; }
        .tip-kurs { background: rgba(56, 189, 248, 0.12); color: #38bdf8; }
        .tip-kategori { background: rgba(52, 211, 153, 0.12); color: #34d399; }
        .tip-egitmen { background: rgba(192, 132, 252, 0.12); color: #c084fc; }

        .nb-arama-bos { padding: 18px; text-align: center; color: #94a3b8; font-size: 0.9rem; }

        .nb-aksiyon { display: flex; align-items: center; gap: 16px; margin-left: auto; }

        .nb-ikon-btn {
          position: relative;
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          color: #cbd5e1;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          transition: all 0.2s;
        }
        .nb-ikon-btn:hover { background: rgba(255, 255, 255, 0.09); color: white; }

        .nb-rozet {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 18px;
          height: 18px;
          padding: 0 5px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          background: #4f46e5;
          color: white;
          font-size: 0.7rem;
          font-weight: 700;
          box-sizing: border-box;
        }

        .nb-giris {
          padding: 9px 18px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          color: white;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          background: rgba(255, 255, 255, 0.03);
          transition: all 0.2s;
        }
        .nb-giris:hover { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.4); }

        .pm-kap { position: relative; }
        .pm-avatar-btn {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border: 2px solid transparent;
          border-radius: 50%;
          background: linear-gradient(135deg, #4f46e5, #06b6d4);
          color: white;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          transition: border-color 0.2s, transform 0.2s;
        }
        .pm-avatar-btn:hover { border-color: rgba(255, 255, 255, 0.6); transform: scale(1.05); }

        .pm-menu {
          position: absolute;
          right: 0;
          top: calc(100% + 12px);
          z-index: 10;
          width: 280px;
          max-width: calc(100vw - 32px);
          overflow: hidden;
          background: #121522;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
          color: white;
          pointer-events: auto;
        }
        .pm-ust { display: flex; align-items: center; gap: 14px; padding: 18px; background: rgba(255, 255, 255, 0.02); }
        .pm-avatar-buyuk {
          flex-shrink: 0; width: 50px; height: 50px; display: grid; place-items: center;
          border-radius: 50%; background: linear-gradient(135deg, #4f46e5, #06b6d4);
          font-weight: 700; font-size: 1.1rem;
        }
        .pm-bilgi { min-width: 0; }
        .pm-ad { font-weight: 700; font-size: 0.95rem; }
        .pm-email { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.78rem; color: #94a3b8; margin-top: 2px; }
        .pm-rol { display: inline-block; margin-top: 6px; padding: 2px 8px; border-radius: 999px; background: rgba(79, 70, 229, 0.2); color: #a5b4fc; font-size: 0.7rem; font-weight: 600; }
        .pm-bolum { padding: 6px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); }
        .pm-link {
          display: block; width: 100%; padding: 10px 18px; border: none; background: none;
          color: #cbd5e1; font-size: 0.9rem; font-family: inherit; text-align: left; text-decoration: none; cursor: pointer;
          box-sizing: border-box;
          transition: background 0.15s, color 0.15s;
        }
        .pm-link:hover { background: rgba(99, 102, 241, 0.1); color: white; }
        .pm-cikis:hover { color: #fca5a5 !important; background: rgba(248, 113, 113, 0.08) !important; }

        /* ===== Açık tema ===== */
        html[data-tema="acik"] .nb-header {
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(12px);
          border-bottom-color: #e2e8f0;
          color: #0f172a;
          box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
        }
        html[data-tema="acik"] .nb-nav-link { color: #334155; }
        html[data-tema="acik"] .nb-nav-link:hover { color: #0f172a; }
        html[data-tema="acik"] .nb-dropdown,
        html[data-tema="acik"] .nb-arama-dropdown,
        html[data-tema="acik"] .pm-menu {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
          color: #0f172a;
        }
        html[data-tema="acik"] .nb-dropdown::-webkit-scrollbar-thumb { background: rgba(15, 23, 42, 0.15); }
        html[data-tema="acik"] .nb-dropdown-title { color: #4f46e5; }
        html[data-tema="acik"] .nb-dropdown-item,
        html[data-tema="acik"] .pm-link { color: #334155; }
        html[data-tema="acik"] .nb-dropdown-item:hover,
        html[data-tema="acik"] .nb-arama-sonuc:hover,
        html[data-tema="acik"] .pm-link:hover { background: rgba(99, 102, 241, 0.08); color: #0f172a; }
        html[data-tema="acik"] .nb-dropdown-item small,
        html[data-tema="acik"] .nb-arama-ikon,
        html[data-tema="acik"] .nb-arama-bos,
        html[data-tema="acik"] .pm-email { color: #64748b; }
        html[data-tema="acik"] .nb-arama-input {
          background: #f1f5f9;
          border-color: #e2e8f0;
          color: #0f172a;
        }
        html[data-tema="acik"] .nb-arama-input::placeholder { color: #64748b; }
        html[data-tema="acik"] .nb-arama-input:focus { background: #ffffff; border-color: #6366f1; }
        html[data-tema="acik"] .nb-arama-sonuc { color: #1e293b; border-bottom-color: #f1f5f9; }
        html[data-tema="acik"] .tip-kurs { color: #0369a1; }
        html[data-tema="acik"] .tip-kategori { color: #047857; }
        html[data-tema="acik"] .tip-egitmen { color: #7e22ce; }
        html[data-tema="acik"] .nb-ikon-btn {
          color: #334155;
          background: #ffffff;
          border-color: #e2e8f0;
        }
        html[data-tema="acik"] .nb-ikon-btn:hover { background: #f1f5f9; color: #0f172a; }
        html[data-tema="acik"] .nb-giris {
          color: #0f172a;
          background: #ffffff;
          border-color: #cbd5e1;
        }
        html[data-tema="acik"] .nb-giris:hover { background: #f1f5f9; border-color: #94a3b8; }
        html[data-tema="acik"] .pm-ust { background: #f8fafc; }
        html[data-tema="acik"] .pm-bolum { border-top-color: #f1f5f9; }
        html[data-tema="acik"] .pm-rol { background: rgba(79, 70, 229, 0.1); color: #4338ca; }
        html[data-tema="acik"] .pm-cikis:hover { color: #dc2626 !important; }

        @media (max-width: 768px) {
          .nb-header { padding: 12px 18px; }
          .nb-arama { order: 3; flex-basis: 100%; max-width: none; }
          .nb-nav { order: 4; flex-basis: 100%; justify-content: space-around; gap: 10px; }
          .nb-giris { display: none; }
        }
      `}</style>

      <Link href="/" className="nb-marka">
        <Logo />
      </Link>

      <nav className="nb-nav">
        <div className="nb-nav-item">
          <Link href="/" className="nb-nav-link">{m.anaSayfa} ▾</Link>
          <div className="nb-dropdown">
            <div className="nb-dropdown-title">{m.hizliErisim}</div>
            <Link href="/" className="nb-dropdown-item">{m.anasayfaPaneli}</Link>
            <Link href="/#egitmenler" className="nb-dropdown-item">{m.oneCikanEgitmenler}</Link>
          </div>
        </div>

        <div className="nb-nav-item">
          <Link href="/kurslar" className="nb-nav-link">{m.kurslar} ▾</Link>
          <div className="nb-dropdown">
            <div className="nb-dropdown-title">{m.tumKurslar} ({tumKurslarListesi.length})</div>
            {tumKurslarListesi.map((kurs) => (
              <Link key={kurs.slug} href={`/kurslar/${kurs.slug}`} className="nb-dropdown-item">
                {kurs.baslik}
                <small>{kategoriAdi(kurs.kategori, dil)} · {kurs.egitmen}</small>
              </Link>
            ))}
          </div>
        </div>

        <div className="nb-nav-item">
          <Link href="/egitmenler" className="nb-nav-link">{m.egitmenler} ▾</Link>
          <div className="nb-dropdown">
            <div className="nb-dropdown-title">{m.tumEgitmenler} ({tumEgitmenlerListesi.length})</div>
            {tumEgitmenlerListesi.map((egitmen) => (
              <Link key={egitmen.baslik} href={egitmen.link} className="nb-dropdown-item">
                {egitmen.baslik}
                <small>{egitmen.unvan}</small>
              </Link>
            ))}
          </div>
        </div>

        <div className="nb-nav-item">
          <Link href="/hakkimizda" className="nb-nav-link">{m.hakkimizda} ▾</Link>
          <div className="nb-dropdown">
            <div className="nb-dropdown-title">{m.kurumsal}</div>
            <Link href="/hakkimizda" className="nb-dropdown-item">{m.bizKimiz}</Link>
            <Link href="/hakkimizda#misyon" className="nb-dropdown-item">{m.misyon}</Link>
          </div>
        </div>
      </nav>

      <div className="nb-arama" ref={aramaRef}>
        <svg
          className="nb-arama-ikon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>

        <input
          type="search"
          className="nb-arama-input"
          placeholder={m.araPlaceholder}
          value={aramaMetni}
          onChange={(e) => {
            setAramaMetni(e.target.value);
            setAramaAcik(true);
          }}
          onFocus={() => setAramaAcik(true)}
          aria-label={m.kursAra}
        />

        {aramaAcik && aramaMetni.trim() !== "" && (
          <div className="nb-arama-dropdown">
            {filtrelenmisSonuclar.length > 0 ? (
              filtrelenmisSonuclar.map((sonuc) => (
                <Link
                  key={sonuc.tip + sonuc.baslik}
                  href={sonuc.link}
                  className="nb-arama-sonuc"
                  onClick={() => {
                    setAramaAcik(false);
                    setAramaMetni("");
                  }}
                >
                  <span>{sonuc.tip === "Kategori" ? kategoriAdi(sonuc.baslik, dil) : sonuc.baslik}</span>
                  <span
                    className={`nb-arama-tip ${
                      sonuc.tip === "Kurs"
                        ? "tip-kurs"
                        : sonuc.tip === "Kategori"
                        ? "tip-kategori"
                        : "tip-egitmen"
                    }`}
                  >
                    {m.tip[sonuc.tip] ?? sonuc.tip}
                  </span>
                </Link>
              ))
            ) : (
              <div className="nb-arama-bos">{m.sonucYok}</div>
            )}
          </div>
        )}
      </div>

      <div className="nb-aksiyon">
        <TercihButonlari />

        <Link href="/sepet" className="nb-ikon-btn" aria-label={m.sepetim}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6" />
          </svg>
          {sepetSayisi > 0 && <span className="nb-rozet">{sepetSayisi}</span>}
        </Link>

        {kullanici ? (
          <ProfilMenu kullanici={kullanici} />
        ) : (
          <Link href="/giris" className="nb-giris">
            {m.girisYap}
          </Link>
        )}
      </div>
    </header>
  );
}