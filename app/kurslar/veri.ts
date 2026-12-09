// app/kurslar/veri.ts
export type Kurs = {
  slug: string;
  baslik: string;
  kategori: string;
  seviye: 1 | 2 | 3;
  seviyeAd: string;
  egitmen: string;
  unvan: string;
  ogrenci: string;
  puan: number;
  fiyat: string;
};

// Veritabanı boşsa veya ulaşılamazsa sayfada gösterilen yedek liste.
// Aynı liste /api/kurslar/seed ile MongoDB'ye de aktarılır.
export const yedekKurslar: Kurs[] = [
  { slug: "sifirdan-react", baslik: "Sıfırdan React", kategori: "Web Geliştirme", seviye: 1, seviyeAd: "Başlangıç", egitmen: "Ahmet Yılmaz", unvan: "Frontend Geliştirici", ogrenci: "1.240", puan: 5, fiyat: "₺499" },
  { slug: "nextjs-full-stack", baslik: "Next.js ile Full-Stack Geliştirme", kategori: "Web Geliştirme", seviye: 3, seviyeAd: "İleri", egitmen: "Zeynep Kaya", unvan: "Yazılım Mimarı", ogrenci: "860", puan: 5, fiyat: "₺699" },
  { slug: "typescript-temelleri", baslik: "TypeScript Temelleri", kategori: "Programlama", seviye: 2, seviyeAd: "Orta", egitmen: "Mert Demir", unvan: "Kıdemli Yazılım Mühendisi", ogrenci: "2.100", puan: 4, fiyat: "₺349" },
  { slug: "flutter-mobil-uygulama", baslik: "Flutter ile Mobil Uygulama Geliştirme", kategori: "Mobil Geliştirme", seviye: 1, seviyeAd: "Başlangıç", egitmen: "Elif Çelik", unvan: "Mobil Geliştirici", ogrenci: "1.500", puan: 5, fiyat: "₺599" },
  { slug: "python-veri-analizi", baslik: "Python ile Veri Analizi ve Bilimi", kategori: "Veri Bilimi", seviye: 2, seviyeAd: "Orta", egitmen: "Can Aydın", unvan: "Data Scientist", ogrenci: "3.400", puan: 5, fiyat: "₺450" },
  { slug: "etik-hackleme", baslik: "Siber Güvenlik ve Etik Hackleme", kategori: "Siber Güvenlik", seviye: 3, seviyeAd: "İleri", egitmen: "Burak Koç", unvan: "Siber Güvenlik Uzmanı", ogrenci: "980", puan: 4, fiyat: "₺899" },
  { slug: "ui-ux-web-tasarim", baslik: "UI/UX Web ve Arayüz Tasarımı", kategori: "Tasarım", seviye: 1, seviyeAd: "Başlangıç", egitmen: "Selin Arslan", unvan: "Product Designer", ogrenci: "1.920", puan: 4, fiyat: "₺399" },
  { slug: "nodejs-api-gelistirme", baslik: "Node.js ile Backend API Geliştirme", kategori: "Web Geliştirme", seviye: 2, seviyeAd: "Orta", egitmen: "Emre Yıldız", unvan: "Backend Developer", ogrenci: "1.150", puan: 5, fiyat: "₺479" },
  { slug: "ileri-javascript", baslik: "Modern ve İleri Seviye JavaScript", kategori: "Web Geliştirme", seviye: 2, seviyeAd: "Orta", egitmen: "Kerem Tunç", unvan: "Lead Frontend Engineer", ogrenci: "2.450", puan: 5, fiyat: "₺420" },
  { slug: "docker-kubernetes", baslik: "Docker ve Kubernetes ile DevOps", kategori: "DevOps", seviye: 3, seviyeAd: "İleri", egitmen: "Hakan Öztürk", unvan: "Cloud Architect", ogrenci: "740", puan: 5, fiyat: "₺750" },
  { slug: "unity-oyun-gelistirme", baslik: "Unity ile 3D Oyun Geliştirme", kategori: "Oyun", seviye: 2, seviyeAd: "Orta", egitmen: "Deniz Aksoy", unvan: "Game Developer", ogrenci: "4.120", puan: 5, fiyat: "₺650" },
  { slug: "sql-veritabanlari", baslik: "SQL ve İlişkisel Veritabanı Yönetimi", kategori: "Veritabanı", seviye: 1, seviyeAd: "Başlangıç", egitmen: "Büşra Şahin", unvan: "Database Administrator", ogrenci: "3.100", puan: 4, fiyat: "₺299" },
  { slug: "machine-learning", baslik: "Yapay Zeka ve Makine Öğrenmesi", kategori: "Yapay Zeka", seviye: 3, seviyeAd: "İleri", egitmen: "Tarık Korkmaz", unvan: "AI Researcher", ogrenci: "1.850", puan: 5, fiyat: "₺999" },
  { slug: "vuejs-giris", baslik: "Vue.js 3 ile Komponent Tabanlı Geliştirme", kategori: "Web Geliştirme", seviye: 2, seviyeAd: "Orta", egitmen: "Aslı Güneş", unvan: "UI Developer", ogrenci: "920", puan: 4, fiyat: "₺440" },
  { slug: "c-sharp-programlama", baslik: "C# ile Nesne Yönelimli Programlama", kategori: "Programlama", seviye: 1, seviyeAd: "Başlangıç", egitmen: "Murat Yücel", unvan: "Software Consultant", ogrenci: "2.800", puan: 5, fiyat: "₺490" },
  { slug: "figma-masterclass", baslik: "Figma ile Profesyonel Arayüz Tasarımı", kategori: "Tasarım", seviye: 2, seviyeAd: "Orta", egitmen: "Gizem Kurt", unvan: "UX Lead", ogrenci: "1.650", puan: 5, fiyat: "₺380" },
  { slug: "go-dilinde-backend", baslik: "Go (Golang) ile Yüksek Performanslı Servisler", kategori: "Web Geliştirme", seviye: 3, seviyeAd: "İleri", egitmen: "Serkan Çetin", unvan: "Principal Engineer", ogrenci: "610", puan: 5, fiyat: "₺680" },
  { slug: "swift-ios-gelistirme", baslik: "Swift ile iOS Mobil Uygulama", kategori: "Mobil Geliştirme", seviye: 2, seviyeAd: "Orta", egitmen: "Cemre Polat", unvan: "iOS Developer", ogrenci: "1.100", puan: 4, fiyat: "₺720" },
  { slug: "aws-bulut-bilisim", baslik: "AWS Bulut Bilişim Uzmanlık Eğitimi", kategori: "DevOps", seviye: 3, seviyeAd: "İleri", egitmen: "Oğuzhan Demir", unvan: "Cloud Engineer", ogrenci: "890", puan: 5, fiyat: "₺850" },
  { slug: "wordpress-web-sitesi", baslik: "Sıfırdan WordPress ve E-Ticaret", kategori: "Web Geliştirme", seviye: 1, seviyeAd: "Başlangıç", egitmen: "Melis Erdem", unvan: "Webmaster", ogrenci: "4.500", puan: 4, fiyat: "₺250" },
];

export function slugla(metin: string): string {
  const harita: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u",
    Ç: "c", Ğ: "g", İ: "i", I: "i", Ö: "o", Ş: "s", Ü: "u",
  };
  return metin
    .replace(/[çğıöşüÇĞİIÖŞÜ]/g, (h) => harita[h])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type DbKurs = Record<string, unknown>;

function seviyeNo(deger: unknown): 1 | 2 | 3 {
  if (deger === 1 || deger === 2 || deger === 3) return deger;
  if (typeof deger === "string") {
    const d = deger.toLowerCase();
    if (d.includes("ileri")) return 3;
    if (d.includes("orta")) return 2;
  }
  return 1;
}

// MongoDB'den gelen ham belgeyi sayfanın beklediği biçime çevirir.
// Eksik alanlar için makul varsayılanlar kullanır.
export function kursNormalle(d: DbKurs): Kurs {
  const baslik = typeof d.baslik === "string" && d.baslik ? d.baslik : "Adsız Kurs";
  const no = seviyeNo(d.seviye);
  const seviyeAd =
    typeof d.seviyeAd === "string"
      ? d.seviyeAd
      : typeof d.seviye === "string"
      ? d.seviye
      : ["Başlangıç", "Orta", "İleri"][no - 1];

  const fiyat =
    typeof d.fiyat === "number"
      ? `₺${d.fiyat}`
      : typeof d.fiyat === "string"
      ? d.fiyat
      : "₺0";

  return {
    slug: typeof d.slug === "string" && d.slug ? d.slug : slugla(baslik),
    baslik,
    kategori: typeof d.kategori === "string" ? d.kategori : "Genel",
    seviye: no,
    seviyeAd,
    egitmen: typeof d.egitmen === "string" ? d.egitmen : "Eğitmen",
    unvan: typeof d.unvan === "string" ? d.unvan : "Eğitmen",
    ogrenci: d.ogrenci !== undefined ? String(d.ogrenci) : "0",
    puan: typeof d.puan === "number" ? d.puan : 5,
    fiyat,
  };
}