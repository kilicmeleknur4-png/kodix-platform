import type { Metadata } from "next";
import { notFound } from "next/navigation";

import InstructorDetail, {
  type Instructor,
} from "@/components/InstructorDetail";

const egitmenler: Instructor[] = [
  {
    isim: "Ahmet Yılmaz",
    unvan: "Frontend Geliştirici",
    alan: "Web Geliştirme",
    deneyim: 8,
    bio: "Ölçeklenebilir arayüzleri sade bileşenlere bölmeyi sever.",
    teknolojiler: ["React", "JavaScript", "CSS"],
    kurs: "Sıfırdan React",
    slug: "sifirdan-react",
    saat: 24,
    ders: 86,
    ogrenci: 1240,
    puan: 4.9,
  },
  {
    isim: "Zeynep Kaya",
    unvan: "Yazılım Mimarı",
    alan: "Web Geliştirme",
    deneyim: 12,
    bio: "Büyük ürünlerin mimarisini adım adım, sade anlatır.",
    teknolojiler: ["Next.js", "Node.js", "PostgreSQL"],
    kurs: "Next.js ile Full-Stack Geliştirme",
    slug: "nextjs-full-stack",
    saat: 38,
    ders: 124,
    ogrenci: 860,
    puan: 4.9,
  },
  {
    isim: "Mert Demir",
    unvan: "Kıdemli Yazılım Mühendisi",
    alan: "Programlama",
    deneyim: 10,
    bio: "Tip güvenli kod yazmanın hatayı baştan önlediğine inanır.",
    teknolojiler: ["TypeScript", "Node.js", "Jest"],
    kurs: "TypeScript Temelleri",
    slug: "typescript-temelleri",
    saat: 16,
    ders: 58,
    ogrenci: 2100,
    puan: 4.6,
  },
  {
    isim: "Elif Çelik",
    unvan: "Mobil Geliştirici",
    alan: "Mobil Geliştirme",
    deneyim: 7,
    bio: "Tek kod tabanıyla iki platforma uygulama çıkarır.",
    teknolojiler: ["Flutter", "Dart", "Firebase"],
    kurs: "Flutter ile Mobil Uygulama Geliştirme",
    slug: "flutter-mobil-uygulama",
    saat: 42,
    ders: 110,
    ogrenci: 1500,
    puan: 4.8,
  },
  {
    isim: "Can Aydın",
    unvan: "Data Scientist",
    alan: "Veri Bilimi",
    deneyim: 9,
    bio: "Ham veriyi karar verdiren hikayelere dönüştürür.",
    teknolojiler: ["Python", "Pandas", "NumPy"],
    kurs: "Python ile Veri Analizi ve Bilimi",
    slug: "python-veri-analizi",
    saat: 30,
    ders: 92,
    ogrenci: 3400,
    puan: 4.9,
  },
  {
    isim: "Burak Koç",
    unvan: "Siber Güvenlik Uzmanı",
    alan: "Siber Güvenlik",
    deneyim: 11,
    bio: "Saldırganın gözüyle bakıp sistemleri sağlamlaştırır.",
    teknolojiler: ["Kali Linux", "Burp Suite", "Python"],
    kurs: "Siber Güvenlik ve Etik Hackleme",
    slug: "etik-hackleme",
    saat: 50,
    ders: 140,
    ogrenci: 980,
    puan: 4.6,
  },
  {
    isim: "Selin Arslan",
    unvan: "Product Designer",
    alan: "Tasarım",
    deneyim: 6,
    bio: "Kullanıcı sorununu çizime, çizimi çalışan arayüze çevirir.",
    teknolojiler: ["Figma", "UX Araştırma", "Prototip"],
    kurs: "UI/UX Web ve Arayüz Tasarımı",
    slug: "ui-ux-web-tasarim",
    saat: 20,
    ders: 65,
    ogrenci: 1920,
    puan: 4.5,
  },
  {
    isim: "Emre Yıldız",
    unvan: "Backend Developer",
    alan: "Web Geliştirme",
    deneyim: 9,
    bio: "Hızlı ve güvenli API tasarımı üzerine çalışır.",
    teknolojiler: ["Node.js", "Express", "MongoDB"],
    kurs: "Node.js ile Backend API Geliştirme",
    slug: "nodejs-api-gelistirme",
    saat: 28,
    ders: 74,
    ogrenci: 1150,
    puan: 4.8,
  },
  {
    isim: "Kerem Tunç",
    unvan: "Lead Frontend Engineer",
    alan: "Web Geliştirme",
    deneyim: 11,
    bio: "JavaScript'in köşe taşlarını gerçek projelerle öğretir.",
    teknolojiler: ["JavaScript", "ES2024", "Webpack"],
    kurs: "Modern ve İleri Seviye JavaScript",
    slug: "ileri-javascript",
    saat: 22,
    ders: 70,
    ogrenci: 2450,
    puan: 4.9,
  },
  {
    isim: "Hakan Öztürk",
    unvan: "Cloud Architect",
    alan: "DevOps",
    deneyim: 13,
    bio: "Uygulamaları konteynerlere koyup otomatik yayına alır.",
    teknolojiler: ["Docker", "Kubernetes", "CI/CD"],
    kurs: "Docker ve Kubernetes ile DevOps",
    slug: "docker-kubernetes",
    saat: 35,
    ders: 95,
    ogrenci: 740,
    puan: 4.9,
  },
  {
    isim: "Deniz Aksoy",
    unvan: "Game Developer",
    alan: "Oyun",
    deneyim: 8,
    bio: "Fikri birkaç haftada oynanabilir prototipe dönüştürür.",
    teknolojiler: ["Unity", "C#", "Blender"],
    kurs: "Unity ile 3D Oyun Geliştirme",
    slug: "unity-oyun-gelistirme",
    saat: 45,
    ders: 130,
    ogrenci: 4120,
    puan: 4.9,
  },
  {
    isim: "Büşra Şahin",
    unvan: "Database Administrator",
    alan: "Veritabanı",
    deneyim: 10,
    bio: "Yavaş sorguları hızlandırmak en sevdiği uğraştır.",
    teknolojiler: ["SQL", "PostgreSQL", "MySQL"],
    kurs: "SQL ve İlişkisel Veritabanı Yönetimi",
    slug: "sql-veritabanlari",
    saat: 18,
    ders: 50,
    ogrenci: 3100,
    puan: 4.5,
  },
  {
    isim: "Tarık Korkmaz",
    unvan: "AI Researcher",
    alan: "Yapay Zeka",
    deneyim: 14,
    bio: "Karmaşık modelleri sezgisel örneklerle açıklar.",
    teknolojiler: ["Python", "TensorFlow", "scikit-learn"],
    kurs: "Yapay Zeka ve Makine Öğrenmesi",
    slug: "machine-learning",
    saat: 60,
    ders: 160,
    ogrenci: 1850,
    puan: 5.0,
  },
  {
    isim: "Aslı Güneş",
    unvan: "UI Developer",
    alan: "Web Geliştirme",
    deneyim: 6,
    bio: "Yeniden kullanılabilir bileşen kütüphaneleri kurar.",
    teknolojiler: ["Vue.js", "Pinia", "Vite"],
    kurs: "Vue.js 3 ile Komponent Tabanlı Geliştirme",
    slug: "vuejs-giris",
    saat: 25,
    ders: 80,
    ogrenci: 920,
    puan: 4.6,
  },
  {
    isim: "Murat Yücel",
    unvan: "Software Consultant",
    alan: "Programlama",
    deneyim: 15,
    bio: "Nesne yönelimli tasarımı günlük örneklerle öğretir.",
    teknolojiler: ["C#", ".NET", "OOP"],
    kurs: "C# ile Nesne Yönelimli Programlama",
    slug: "c-sharp-programlama",
    saat: 32,
    ders: 90,
    ogrenci: 2800,
    puan: 4.8,
  },
  {
    isim: "Gizem Kurt",
    unvan: "UX Lead",
    alan: "Tasarım",
    deneyim: 9,
    bio: "Tasarım sistemlerini ekiplerin ortak diline çevirir.",
    teknolojiler: ["Figma", "Auto Layout", "Design System"],
    kurs: "Figma ile Profesyonel Arayüz Tasarımı",
    slug: "figma-masterclass",
    saat: 22,
    ders: 60,
    ogrenci: 1650,
    puan: 4.9,
  },
  {
    isim: "Serkan Çetin",
    unvan: "Principal Engineer",
    alan: "Web Geliştirme",
    deneyim: 16,
    bio: "Az kaynakla çok istek karşılayan servisler yazar.",
    teknolojiler: ["Go", "gRPC", "Redis"],
    kurs: "Go (Golang) ile Yüksek Performanslı Servisler",
    slug: "go-dilinde-backend",
    saat: 28,
    ders: 75,
    ogrenci: 610,
    puan: 4.9,
  },
  {
    isim: "Cemre Polat",
    unvan: "iOS Developer",
    alan: "Mobil Geliştirme",
    deneyim: 7,
    bio: "App Store'a çıkan ilk uygulamanı birlikte hazırlar.",
    teknolojiler: ["Swift", "SwiftUI", "Xcode"],
    kurs: "Swift ile iOS Mobil Uygulama",
    slug: "swift-ios-gelistirme",
    saat: 40,
    ders: 115,
    ogrenci: 1100,
    puan: 4.6,
  },
  {
    isim: "Oğuzhan Demir",
    unvan: "Cloud Engineer",
    alan: "DevOps",
    deneyim: 10,
    bio: "Bulut maliyetini ve güvenliğini birlikte yönetmeyi öğretir.",
    teknolojiler: ["AWS", "Terraform", "Linux"],
    kurs: "AWS Bulut Bilişim Uzmanlık Eğitimi",
    slug: "aws-bulut-bilisim",
    saat: 48,
    ders: 125,
    ogrenci: 890,
    puan: 4.9,
  },
  {
    isim: "Melis Erdem",
    unvan: "Webmaster",
    alan: "Web Geliştirme",
    deneyim: 8,
    bio: "Kod yazmadan da profesyonel site kurulabileceğini gösterir.",
    teknolojiler: ["WordPress", "WooCommerce", "SEO"],
    kurs: "Sıfırdan WordPress ve E-Ticaret",
    slug: "wordpress-web-sitesi",
    saat: 15,
    ders: 45,
    ogrenci: 4500,
    puan: 4.5,
  },
];

export function generateStaticParams() {
  return egitmenler.map((egitmen) => ({
    slug: egitmen.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const egitmen = egitmenler.find(
    (item) => item.slug === slug
  );

  if (!egitmen) {
    return {
      title: "Eğitmen bulunamadı",
    };
  }

  return {
    title: `${egitmen.isim} | Eğitmen`,
    description: egitmen.bio,
  };
}

export default async function EgitmenDetayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const egitmen = egitmenler.find(
    (item) => item.slug === slug
  );

  if (!egitmen) {
    notFound();
  }

  return <InstructorDetail instructor={egitmen} />;
}