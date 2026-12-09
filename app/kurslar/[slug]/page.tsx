// DOSYA YOLU: app/kurslar/[slug]/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { aktifKullanici } from "../../auth";
import { ekKurslar } from "../../ekKurslar";
import React from 'react';
import SertifikaModal, { sertifikaAdiBul } from "../../SertifikaModal";

// PDF'lerin public klasöründeki gerçek yeri: public/notlar/20_kurs_pdf_notlari
const PDF_KLASOR = "/notlar/20_kurs_pdf_notlari";

const kursPdfMap: Record<string, string> = {
  "sifirdan-react": `${PDF_KLASOR}/sifirdan-react.pdf`,
  "nextjs-full-stack": `${PDF_KLASOR}/nextjs-full-stack.pdf`,
  "typescript-temelleri": `${PDF_KLASOR}/typescript-temelleri.pdf`,
  "flutter-mobil-uygulama": `${PDF_KLASOR}/flutter-mobil-uygulama.pdf`,
  "python-veri-analizi": `${PDF_KLASOR}/python-veri-analizi.pdf`,
  "etik-hackleme": `${PDF_KLASOR}/etik-hackleme.pdf`,
  "ui-ux-web-tasarim": `${PDF_KLASOR}/ui-ux-web-tasarim.pdf`,
  "nodejs-api-gelistirme": `${PDF_KLASOR}/nodejs-api-gelistirme.pdf`,
  "ileri-javascript": `${PDF_KLASOR}/ileri-javascript.pdf`,
  "docker-kubernetes": `${PDF_KLASOR}/docker-kubernetes.pdf`,
  "unity-oyun-gelistirme": `${PDF_KLASOR}/unity-oyun-gelistirme.pdf`,
  "sql-veritabanlari": `${PDF_KLASOR}/sql-veritabanlari.pdf`,
  "machine-learning": `${PDF_KLASOR}/machine-learning.pdf`,
  "vuejs-giris": `${PDF_KLASOR}/vuejs-giris.pdf`,
  "c-sharp-programlama": `${PDF_KLASOR}/c-sharp-programlama.pdf`,
  "figma-masterclass": `${PDF_KLASOR}/figma-masterclass.pdf`,
  "go-dilinde-backend": `${PDF_KLASOR}/go-dilinde-backend.pdf`,
  "swift-ios-gelistirme": `${PDF_KLASOR}/swift-ios-gelistirme.pdf`,
  "aws-bulut-bilisim": `${PDF_KLASOR}/aws-bulut-bilisim.pdf`,
  "wordpress-web-sitesi": `${PDF_KLASOR}/wordpress-web-sitesi.pdf`,
};

type AdimTuru = "teori" | "kod" | "proje";

type DersAdimi = {
  id: number;
  baslik: string;
  tur: AdimTuru;
  okuma: string;
  teori: string;
  talimat: string;
  baslangic: string;
  ipucu: string;
  anahtar: string[];
};

type KursBolumu = {
  bolumBaslik: string;
  adimlar: DersAdimi[];
};

type KursDetay = {
  slug: string;
  baslik: string;
  kategori: string;
  seviyeAd: string;
  egitmen: string;
  unvan: string;
  ogrenci: string;
  puan: number;
  fiyat: string;
  aciklama: string;
  mufredat: KursBolumu[];
};

const a = (
  id: number,
  baslik: string,
  tur: AdimTuru,
  okuma: string,
  teori: string,
  talimat: string,
  baslangic: string,
  ipucu: string,
  anahtar: string[]
): DersAdimi => ({ id, baslik, tur, okuma, teori, talimat, baslangic, ipucu, anahtar });

const anaKurslar: KursDetay[] = [
  {
    slug: "sifirdan-react",
    baslik: "Sıfırdan React",
    kategori: "Web Geliştirme",
    seviyeAd: "Başlangıç",
    egitmen: "Ahmet Yılmaz",
    unvan: "Frontend Geliştirici",
    ogrenci: "1.240",
    puan: 5,
    fiyat: "₺499",
    aciklama:
      "React dünyasına sıfırdan adım atın; okuyarak ve kod yazarak modern web uygulamaları geliştirmeyi öğrenin.",
    mufredat: [
      {
        bolumBaslik: "Bölüm 1: Modern JavaScript Hatırlatması",
        adimlar: [
          a(1, "Arrow Functions ve Destructuring", "kod", "4 dk okuma",
            "Arrow function, fonksiyonları kısa yazmanın yoludur: (a, b) => a + b.\n\nDestructuring ile nesne veya dizilerden değerleri tek satırda çıkarabilirsin: const { ad } = kisi;",
            "`topla` adında iki sayıyı toplayan bir arrow function yaz.",
            "const topla = ", "=> kullanmayı unutma.", ["=>", "topla"]),
          a(2, "Array Map, Filter ve Reduce", "kod", "5 dk okuma",
            "map her elemanı dönüştürür, filter koşula uyanları seçer, reduce ise diziyi tek bir değere indirger.\n\nReact'te liste çizerken en çok map kullanılır.",
            "[1, 2, 3] dizisindeki her sayıyı 2 ile çarpan bir map ifadesi yaz.",
            "const sonuc = [1, 2, 3]", "dizi.map(x => ...) biçimini kullan.", [".map", "*"]),
          a(3, "Asenkron Programlama (Async/Await)", "kod", "5 dk okuma",
            "API çağrıları zaman alır. async fonksiyon içinde await ile cevabı bekleyebilirsin.\n\nHataları yakalamak için try/catch kullanılır.",
            "fetch ile bir adrese istek atan async bir fonksiyon yaz.",
            "async function veriGetir() {\n  \n}", "await fetch(...) kullan.", ["async", "await", "fetch"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 2: React Temelleri ve JSX",
        adimlar: [
          a(4, "Virtual DOM ve React'in Çalışma Prensibi", "teori", "3 dk okuma",
            "React, ekranı doğrudan değiştirmek yerine önce bellekte bir kopya (Virtual DOM) oluşturur.\n\nİki sürümü karşılaştırır ve yalnızca değişen kısımları gerçek DOM'a uygular.",
            "Kendi cümlelerinle Virtual DOM'un neden hızlı olduğunu yaz.",
            "", "Karşılaştırma ve sadece değişenin güncellenmesinden bahset.", ["dom"]),
          a(5, "Vite ile Proje Kurulumu", "kod", "3 dk okuma",
            "Vite hızlı bir geliştirme ortamı sunar. Tek komutla proje oluşturulur ve geliştirme sunucusu başlatılır.",
            "Vite ile react-ts şablonlu `uygulamam` adlı proje oluşturan komutu yaz.",
            "npm ", "npm create vite@latest -- --template react-ts", ["vite", "uygulamam"]),
          a(6, "JSX Sözdizimi ve Kuralları", "kod", "4 dk okuma",
            "JSX, JavaScript içinde HTML benzeri yazım sağlar. Tek bir kök eleman döndürmelisin ve class yerine className kullanılır.\n\nJavaScript ifadeleri süslü parantez içine yazılır: {ad}.",
            "className'i `kart` olan bir div içinde {baslik} değişkenini gösteren JSX yaz.",
            "return (\n  \n);", "<div className=\"kart\">{baslik}</div>", ["classname", "kart", "{baslik}"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 3: Props ve State Yönetimi",
        adimlar: [
          a(7, "Props ile Veri Aktarımı", "kod", "4 dk okuma",
            "Props, üst bileşenden alt bileşene veri göndermenin yoludur. Alt bileşen props'u değiştiremez, sadece okur.",
            "`ad` prop'u alan ve ekrana yazdıran `Selam` bileşenini yaz.",
            "function Selam(", "function Selam({ ad }) { ... }", ["selam", "ad"]),
          a(8, "useState ile Dinamik Durumlar", "kod", "5 dk okuma",
            "useState, bileşene hafıza kazandırır: const [sayi, setSayi] = useState(0).\n\nState değiştiğinde bileşen yeniden çizilir.",
            "0'dan başlayan bir `sayac` state'i tanımla.",
            "const [", "const [sayac, setSayac] = useState(0);", ["usestate", "sayac"]),
          a(9, "Form Yönetimi ve Input Kontrolü", "kod", "5 dk okuma",
            "Kontrollü input'ta değer state'ten gelir, onChange ile state güncellenir.",
            "value ve onChange kullanan kontrollü bir input yaz.",
            "<input ", "value={...} onChange={e => ...(e.target.value)}", ["value", "onchange"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 4: useEffect ve Proje",
        adimlar: [
          a(10, "useEffect ile API'den Veri Çekme", "kod", "6 dk okuma",
            "useEffect, bileşen ekrana geldiğinde yan etkileri (veri çekme gibi) çalıştırır. Bağımlılık dizisi [] ise yalnızca ilk render'da çalışır.",
            "Boş bağımlılık dizisiyle çalışan bir useEffect yaz.",
            "useEffect(() => {\n  \n}, ", "İkinci parametre [] olmalı.", ["useeffect", "[]"]),
          a(11, "Custom Hooks Geliştirme", "kod", "5 dk okuma",
            "Custom hook, 'use' ile başlayan ve tekrar eden mantığı paylaşan bir fonksiyondur.",
            "`useSayac` adında bir custom hook tanımla.",
            "function ", "function useSayac() { ... }", ["usesayac", "usestate"]),
          a(12, "Final Projesi: E-Ticaret Arayüzü", "proje", "8 dk okuma",
            "Şimdiye kadar öğrendiklerini birleştir: ürün listesi (map), sepet sayısı (useState) ve veri çekme (useEffect).",
            "Ürün listesini map ile çizen ve sepet sayısını state'te tutan bileşenin iskeletini yaz.",
            "export default function Magaza() {\n  \n}", "Önce state, sonra map ile liste.", ["usestate", "map", "export default"]),
        ],
      },
    ],
  },
  {
    slug: "nextjs-full-stack",
    baslik: "Next.js ile Full-Stack Geliştirme",
    kategori: "Web Geliştirme",
    seviyeAd: "İleri",
    egitmen: "Zeynep Kaya",
    unvan: "Yazılım Mimarı",
    ogrenci: "860",
    puan: 5,
    fiyat: "₺699",
    aciklama:
      "Next.js ile uçtan uca modern ve yüksek performanslı full-stack projeleri, uygulamalı görevlerle geliştirin.",
    mufredat: [
      {
        bolumBaslik: "Bölüm 1: App Router Mimarisi",
        adimlar: [
          a(1, "SSR, SSG ve ISR Stratejileri", "teori", "4 dk okuma",
            "SSR her istekte sunucuda, SSG derleme zamanında sayfa üretir. ISR ise statik sayfaları belirli aralıklarla yeniler.",
            "Bir blog sayfası için hangi stratejiyi seçerdin? Gerekçeni yaz.",
            "", "Veri ne sıklıkla değişiyor diye düşün.", ["ssg"]),
          a(2, "App Router Dosya Düzeni ve Layouts", "kod", "4 dk okuma",
            "app klasöründe page.tsx rotanın içeriğini, layout.tsx ise ortak çerçeveyi tanımlar. Layout, children prop'u ile sayfayı sarar.",
            "children alan basit bir layout bileşeni yaz.",
            "export default function Layout(", "{ children }: { children: React.ReactNode }", ["layout", "children"]),
          a(3, "Server vs Client Components", "kod", "5 dk okuma",
            "Bileşenler varsayılan olarak sunucuda çalışır. State veya tarayıcı olayı gerekiyorsa dosyanın en üstüne 'use client' yazılır.",
            "Dosyayı client component yapan satırı ve bir useState örneğini yaz.",
            "", "İlk satır direktif olmalı.", ["use client", "usestate"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 2: Rotalama ve Veri Çekme",
        adimlar: [
          a(4, "Dinamik Rotalar ve [slug]", "kod", "4 dk okuma",
            "Klasör adını köşeli parantezle yazarsan ([slug]) dinamik rota oluşur. Client component'te useParams ile değeri alırsın.",
            "useParams ile slug değerini okuyan kodu yaz.",
            "const params = ", "const slug = params.slug as string;", ["useparams", "slug"]),
          a(5, "Server Side Veri Çekme ve Caching", "kod", "5 dk okuma",
            "Server component'te doğrudan async/await ile veri çekebilirsin. fetch için cache ve revalidate seçenekleri vardır.",
            "60 saniyede bir yenilenen bir fetch isteği yaz.",
            "const res = await fetch(", "{ next: { revalidate: 60 } }", ["fetch", "revalidate"]),
          a(6, "SEO ve Metadata Yönetimi", "kod", "4 dk okuma",
            "Sayfada metadata nesnesi dışa aktararak title ve description tanımlayabilirsin.",
            "title ve description içeren bir metadata nesnesi yaz.",
            "export const metadata = ", "{ title: ..., description: ... }", ["metadata", "title", "description"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 3: Server Actions ve Backend",
        adimlar: [
          a(7, "Server Actions ile Form İşleme", "kod", "6 dk okuma",
            "'use server' ile işaretlenen fonksiyonlar sunucuda çalışır ve form action'ına doğrudan verilebilir.",
            "FormData alan bir server action yaz.",
            "async function kaydet(formData: FormData) {\n  \n}", "En üste 'use server' ekle.", ["use server", "formdata"]),
          a(8, "Route Handlers (REST API)", "kod", "5 dk okuma",
            "app/api/.../route.ts dosyasında GET, POST gibi fonksiyonlar dışa aktararak API uç noktası oluşturursun.",
            "JSON dönen bir GET handler yaz.",
            "export async function GET() {\n  \n}", "Response.json({ ... }) kullan.", ["get", "json"]),
          a(9, "Zod ile Veri Doğrulama", "kod", "5 dk okuma",
            "Zod ile şema tanımlar, gelen veriyi parse veya safeParse ile doğrularsın.",
            "email alanı e-posta formatında olan bir Zod şeması yaz.",
            "const sema = z.object({\n  \n});", "z.string().email()", ["z.object", "email"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 4: Veritabanı ve Auth",
        adimlar: [
          a(10, "Prisma ORM ile Veritabanı", "kod", "6 dk okuma",
            "Prisma, schema.prisma dosyasında model tanımlamanı ve tip güvenli sorgu yazmanı sağlar.",
            "id ve baslik alanlı bir `Kurs` modeli tanımla.",
            "model Kurs {\n  \n}", "id Int @id @default(autoincrement())", ["model kurs", "@id"]),
          a(11, "NextAuth ile Kimlik Doğrulama", "teori", "6 dk okuma",
            "NextAuth; oturum, sağlayıcı (provider) ve callback yapılarını hazır sunar. Oturum bilgisi sunucuda veya istemcide okunabilir.",
            "Hangi sağlayıcıları (Google, e-posta vb.) neden ekleyeceğini yaz.",
            "", "Kullanıcı deneyimi ve güvenliği düşün.", ["google"]),
          a(12, "Vercel ile Canlıya Alma", "proje", "4 dk okuma",
            "Vercel, GitHub deposunu bağlayıp her push'ta otomatik yayın yapar. Ortam değişkenlerini panelden tanımlarsın.",
            "Yayına almadan önce kontrol edeceğin 3 maddeyi yaz.",
            "", "env değişkenleri, build hatası, veritabanı bağlantısı.", ["env"]),
        ],
      },
    ],
  },
  {
    slug: "python-veri-analizi",
    baslik: "Python ile Veri Analizi ve Bilimi",
    kategori: "Veri Bilimi",
    seviyeAd: "Orta",
    egitmen: "Can Aydın",
    unvan: "Data Scientist",
    ogrenci: "3.400",
    puan: 5,
    fiyat: "₺450",
    aciklama:
      "Pandas, NumPy ve Python ile ham verileri, pratik görevler yaparak anlamlı içgörülere dönüştürün.",
    mufredat: [
      {
        bolumBaslik: "Bölüm 1: Python Veri Bilimi Temelleri",
        adimlar: [
          a(1, "Jupyter Notebook Ortamı", "teori", "3 dk okuma",
            "Jupyter, kodu hücreler halinde çalıştırıp sonucu hemen görmeni sağlar. Kod ve açıklama aynı belgede durur.",
            "Jupyter'i neden analiz için uygun bulduğunu kısaca yaz.",
            "", "Hızlı deneme ve görselleştirme.", ["jupyter"]),
          a(2, "Temel Veri Yapıları ve List Comprehensions", "kod", "4 dk okuma",
            "List comprehension, döngüyü tek satırda liste üretmeye çevirir: [x*2 for x in liste].",
            "1'den 5'e kadar sayıların karesini üreten bir list comprehension yaz.",
            "kareler = ", "[x**2 for x in range(1, 6)]", ["for", "in", "**"]),
          a(3, "NumPy Arrays ile Vektörel İşlemler", "kod", "5 dk okuma",
            "NumPy dizileri üzerinde döngü yazmadan toplu işlem yapabilirsin: dizi * 2 tüm elemanları çarpar.",
            "np.array ile [1, 2, 3] dizisi oluşturup 10 ile çarp.",
            "import numpy as np\n", "np.array([...]) * 10", ["np.array", "10"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 2: Pandas ile Veri Manipülasyonu",
        adimlar: [
          a(4, "Series ve DataFrame Yapısı", "kod", "5 dk okuma",
            "DataFrame satır ve sütunlardan oluşan bir tablodur. Sözlükten kolayca oluşturulur.",
            "ad ve yas sütunlu küçük bir DataFrame oluştur.",
            "import pandas as pd\n", "pd.DataFrame({ ... })", ["dataframe", "ad", "yas"]),
          a(5, "Filtreleme, Sıralama ve Gruplama", "kod", "6 dk okuma",
            "Filtre için df[df['yas'] > 18], sıralama için sort_values, gruplama için groupby kullanılır.",
            "df'yi 'sehir' sütununa göre gruplayıp 'maas' ortalamasını al.",
            "df.", "groupby('sehir')['maas'].mean()", ["groupby", "mean"]),
          a(6, "Eksik Verilerle Mücadele", "kod", "5 dk okuma",
            "dropna eksik satırları siler, fillna ise belirlediğin değerle doldurur.",
            "'yas' sütunundaki eksik değerleri 0 ile doldur.",
            "df['yas'] = ", "df['yas'].fillna(0)", ["fillna"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 3: Veri Görselleştirme",
        adimlar: [
          a(7, "Matplotlib ile Grafikler", "kod", "5 dk okuma",
            "plt.plot çizgi, plt.scatter dağılım grafiği çizer. plt.show() ile gösterilir.",
            "x ve y listeleriyle çizgi grafiği çiz.",
            "import matplotlib.pyplot as plt\n", "plt.plot(x, y)", ["plt.plot", "plt.show"]),
          a(8, "Seaborn ile İstatistiksel Grafikler", "kod", "5 dk okuma",
            "Seaborn, istatistiksel grafikleri (heatmap, boxplot) az kodla üretir.",
            "df için bir boxplot çiz.",
            "import seaborn as sns\n", "sns.boxplot(data=df)", ["sns.boxplot"]),
          a(9, "Gerçek Dünya Veri Seti Analizi", "proje", "7 dk okuma",
            "Bir CSV'yi oku, ilk satırlarına bak, özet istatistikleri incele ve ilginç bir soruya cevap ara.",
            "CSV dosyasını okuyup ilk 5 satırı ve özet istatistikleri gösteren kodu yaz.",
            "df = ", "pd.read_csv(...), head(), describe()", ["read_csv", "head", "describe"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 4: Makine Öğrenmesine Giriş",
        adimlar: [
          a(10, "Scikit-Learn'e Giriş", "teori", "4 dk okuma",
            "Scikit-Learn'de iş akışı: veriyi böl, modeli oluştur, fit ile eğit, predict ile tahmin et.",
            "train_test_split'i neden kullandığımızı kendi cümlelerinle yaz.",
            "", "Modelin görmediği veriyle test etmek.", ["test"]),
          a(11, "Lineer Regresyon ile Tahmin", "kod", "6 dk okuma",
            "LinearRegression modeli sayısal bir değeri tahmin eder.",
            "Modeli oluştur ve X_train, y_train ile eğit.",
            "from sklearn.linear_model import LinearRegression\n", "model.fit(X_train, y_train)", ["linearregression", "fit"]),
          a(12, "Final Veri Bilimi Projesi", "proje", "8 dk okuma",
            "Veriyi yükle, temizle, görselleştir, modeli eğit ve bulgularını kısa bir rapora dök.",
            "Projen için 4 adımlık bir plan yaz.",
            "", "Yükle, temizle, modelle, raporla.", ["model"]),
        ],
      },
    ],
  },
  {
    slug: "unity-oyun-gelistirme",
    baslik: "Unity ile 3D Oyun Geliştirme",
    kategori: "Oyun",
    seviyeAd: "Orta",
    egitmen: "Deniz Aksoy",
    unvan: "Game Developer",
    ogrenci: "4.120",
    puan: 5,
    fiyat: "₺650",
    aciklama:
      "Unity motoru ve C# ile 3D oyunları, adım adım görevlerle tasarlayın ve yayına hazırlayın.",
    mufredat: [
      {
        bolumBaslik: "Bölüm 1: Unity Editor ve Temeller",
        adimlar: [
          a(1, "Unity Arayüzü ve Sahne Yönetimi", "teori", "4 dk okuma",
            "Unity'de her nesne bir GameObject'tir ve davranışlar Component'lerle eklenir. Sahne (Scene), oyun dünyasını tutar.",
            "GameObject ile Component arasındaki farkı kendi cümlelerinle yaz.",
            "", "Nesne kapsayıcıdır, component davranıştır.", ["component"]),
          a(2, "C# Scripting ve MonoBehaviour", "kod", "5 dk okuma",
            "Script'ler MonoBehaviour'dan türer. Start oyun başında bir kez, Update her karede çalışır.",
            "Start içinde konsola mesaj yazan bir script yaz.",
            "public class Oyuncu : MonoBehaviour\n{\n    \n}", "Debug.Log(\"...\")", ["start", "debug.log"]),
          a(3, "Karakter Hareketi", "kod", "6 dk okuma",
            "Input.GetAxis ile klavye girdisini okuyup transform.Translate ile nesneyi hareket ettirebilirsin.",
            "Yatay girdiye göre karakteri hareket ettiren Update yaz.",
            "void Update()\n{\n    \n}", "Time.deltaTime ile çarpmayı unutma.", ["getaxis", "translate", "time.deltatime"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 2: Fizik ve Çarpışmalar",
        adimlar: [
          a(4, "Rigidbody ve Collider", "teori", "4 dk okuma",
            "Rigidbody nesneye fizik (yerçekimi, kuvvet) kazandırır. Collider ise çarpışma şeklini belirler.",
            "Bir nesnenin düşmesi için hangi component gerekir? Yaz.",
            "", "Yerçekimi için hangisi?", ["rigidbody"]),
          a(5, "OnCollisionEnter ve OnTriggerEnter", "kod", "5 dk okuma",
            "OnCollisionEnter fiziksel çarpışmada, OnTriggerEnter ise iç içe geçmede çalışır.",
            "Etiketi 'Coin' olan nesneye girince onu yok eden kodu yaz.",
            "void OnTriggerEnter(Collider other)\n{\n    \n}", "other.CompareTag(\"Coin\")", ["comparetag", "destroy"]),
          a(6, "Kamera Takibi (Cinemachine)", "teori", "3 dk okuma",
            "Cinemachine, kamerayı kod yazmadan karakteri takip edecek şekilde ayarlamanı sağlar.",
            "Takip kamerasında hangi iki ayarı (Follow, Look At) neden kullandığını yaz.",
            "", "Follow konumu, Look At bakışı belirler.", ["follow"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 3: Oyun Mekanikleri ve UI",
        adimlar: [
          a(7, "Düşman Yapay Zekası (NavMesh)", "kod", "6 dk okuma",
            "NavMeshAgent, düşmanın engellerden kaçınarak hedefe yürümesini sağlar.",
            "Her karede hedefe giden bir NavMeshAgent komutu yaz.",
            "agent.", "agent.SetDestination(hedef.position)", ["setdestination"]),
          a(8, "Can, Puan ve Envanter Sistemi", "kod", "5 dk okuma",
            "Oyun verileri değişkenlerde tutulur. Hasar aldığında canı azaltıp sıfırın altına düşmesini engellemelisin.",
            "Can değişkenini azaltan bir HasarAl metodu yaz.",
            "public int can = 100;\n\n", "can -= miktar;", ["hasaral", "can"]),
          a(9, "Canvas ile Ana Menü ve Arayüz", "teori", "4 dk okuma",
            "UI elemanları Canvas altında durur. Button'un OnClick olayına bir metot bağlayabilirsin.",
            "Bir 'Başla' butonuna hangi işlemi bağlardın? Yaz.",
            "", "Sahne yüklemeyi düşün.", ["sahne"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 4: Ses, Efektler ve Yayınlama",
        adimlar: [
          a(10, "Audio Source ve Ses Efektleri", "kod", "4 dk okuma",
            "AudioSource component'i ses çalar. Kod içinden Play() ile tetiklenir.",
            "Bir AudioSource değişkeni tanımlayıp Play ile çal.",
            "public AudioSource ses;\n", "ses.Play();", ["audiosource", "play"]),
          a(11, "Partikül Sistemleri", "teori", "4 dk okuma",
            "Particle System ile patlama, ateş ve duman gibi görsel efektler üretilir. Emission, Lifetime ve Color en önemli ayarlardır.",
            "Bir patlama efekti için hangi 3 ayarı değiştirirdin? Yaz.",
            "", "Emission, Lifetime, Color.", ["emission"]),
          a(12, "PC ve Mobil İçin Build Alma", "proje", "4 dk okuma",
            "Build Settings'ten platformu seç, sahneleri ekle ve Build'e bas. Mobilde çözünürlük ve performans ayarlarına dikkat et.",
            "Yayın öncesi kontrol listesi için 3 madde yaz.",
            "", "Sahneler, platform, performans.", ["sahne"]),
        ],
      },
    ],
  },
  {
    slug: "etik-hackleme",
    baslik: "Siber Güvenlik ve Etik Hackleme",
    kategori: "Siber Güvenlik",
    seviyeAd: "İleri",
    egitmen: "Burak Koç",
    unvan: "Siber Güvenlik Uzmanı",
    ogrenci: "980",
    puan: 4,
    fiyat: "₺899",
    aciklama:
      "Sistem açıklarını bulmayı ve siber güvenliği, yalnızca yasal ve izole laboratuvar ortamlarında uygulamalı görevlerle öğrenin.",
    mufredat: [
      {
        bolumBaslik: "Bölüm 1: Ağ Temelleri ve Keşif",
        adimlar: [
          a(1, "TCP/IP ve Paket Analizi", "teori", "5 dk okuma",
            "TCP/IP, cihazların ağda nasıl konuştuğunu tanımlar. Wireshark gibi araçlar kendi laboratuvar ağındaki paketleri incelemene yarar.",
            "TCP üçlü el sıkışmasının adımlarını yaz.",
            "", "SYN, SYN-ACK, ACK.", ["syn", "ack"]),
          a(2, "Nmap ile Port Taraması", "kod", "5 dk okuma",
            "Nmap açık portları ve servisleri keşfeder. Yalnızca sahibi olduğun veya yazılı izin aldığın sistemleri tara.",
            "Kendi laboratuvar makinen (192.168.56.10) için servis sürümlerini gösteren komutu yaz.",
            "nmap ", "-sV parametresi.", ["nmap", "-sv"]),
          a(3, "Kali Linux Araçlarına Giriş", "teori", "4 dk okuma",
            "Kali, güvenlik testi araçlarını hazır sunan bir dağıtımdır. Sanal makinede, izole bir ağda kullanmak en güvenli yoldur.",
            "Testleri neden sanal ve izole bir laboratuvarda yapmalısın? Yaz.",
            "", "Yasal ve güvenlik sebepleri.", ["izin"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 2: Web Güvenliği ve OWASP Top 10",
        adimlar: [
          a(4, "SQL Injection ve Korunma", "kod", "6 dk okuma",
            "SQL Injection, kullanıcı girdisinin sorguya doğrudan eklenmesiyle oluşur. En etkili korunma parametreli sorgulardır.",
            "Parametreli (prepared statement) bir SQL sorgusu örneği yaz.",
            "SELECT * FROM kullanicilar WHERE ad = ", "? veya $1 kullan.", ["?"]),
          a(5, "Cross-Site Scripting (XSS)", "teori", "5 dk okuma",
            "XSS, güvenilmeyen girdinin sayfada script olarak çalışmasıdır. Çıktıyı kaçışlamak (escape) ve CSP kullanmak başlıca korunma yollarıdır.",
            "XSS'e karşı alınacak 2 önlemi yaz.",
            "", "Escape ve CSP.", ["escape"]),
          a(6, "CSRF ve Yetki Kontrolü", "teori", "5 dk okuma",
            "CSRF, kullanıcının oturumunu istemediği bir istek için kullanmaktır. CSRF token'ı ve SameSite çerezleri korur.",
            "CSRF token'ın nasıl çalıştığını kendi cümlelerinle yaz.",
            "", "Sunucu rastgele bir değer doğrular.", ["token"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 3: Güvenlik Testleri (Laboratuvar)",
        adimlar: [
          a(7, "Güvenlik Test Çerçeveleri", "teori", "5 dk okuma",
            "Metasploit gibi çerçeveler, yetkili güvenlik testlerinde bilinen açıkların doğrulanması için kullanılır. Yalnızca izinli ve izole laboratuvarlarda kullanılmalıdır.",
            "Bir testin yasal olması için gereken şartları yaz.",
            "", "Kapsam ve yazılı izin.", ["izin"]),
          a(8, "Burp Suite ile HTTP İstekleri", "teori", "5 dk okuma",
            "Burp Suite, tarayıcı ile sunucu arasındaki istekleri görmeni ve kendi uygulamanı test etmeni sağlar.",
            "Proxy aracı HTTP isteklerinde neyi görmeni sağlar? Yaz.",
            "", "Başlıklar, parametreler, çerezler.", ["istek"]),
          a(9, "Kablosuz Ağ Güvenliği", "teori", "4 dk okuma",
            "Güçlü şifre, WPA3 ve güncel yazılım kablosuz ağları korur. Testler yalnızca kendi ağında yapılmalıdır.",
            "Evdeki Wi-Fi ağını güvenli hale getirmek için 3 madde yaz.",
            "", "WPA3, güçlü parola, güncelleme.", ["wpa"]),
        ],
      },
      {
        bolumBaslik: "Bölüm 4: Sosyal Mühendislik ve Raporlama",
        adimlar: [
          a(10, "Sosyal Mühendislik ve Phishing Farkındalığı", "teori", "4 dk okuma",
            "Saldırıların çoğu insan faktörünü hedefler. Şüpheli bağlantı, acele ettirme ve beklenmedik ekler başlıca işaretlerdir.",
            "Bir oltalama e-postasını tanıma işaretlerinden 3 tanesini yaz.",
            "", "Gönderen adresi, acil ton, bağlantı.", ["bağlantı"]),
          a(11, "Yetki Yükseltme ve Savunma", "teori", "5 dk okuma",
            "Yetki yükseltme, düşük yetkili hesabın daha yüksek yetki kazanmasıdır. En az yetki ilkesi ve güncel yama bunu zorlaştırır.",
            "En az yetki ilkesini bir örnekle açıkla.",
            "", "Kullanıcıya sadece gerekeni ver.", ["yetki"]),
          a(12, "Profesyonel Rapor Yazımı", "proje", "6 dk okuma",
            "İyi bir rapor özet, bulgular, risk seviyesi ve çözüm önerilerini içerir.",
            "Bir bulgu için kısa rapor şablonu yaz (başlık, risk, çözüm).",
            "Başlık:\nRisk:\nÇözüm:", "Üç başlığı doldur.", ["risk", "çözüm"]),
        ],
      },
    ],
  },
];

const kursDetaylari: KursDetay[] = [...anaKurslar, ...ekKurslar];

const turEtiket: Record<AdimTuru, string> = {
  teori: "Teori",
  kod: "Kodlama",
  proje: "Proje",
};

const turIkon: Record<AdimTuru, string> = {
  teori: "✎",
  kod: "</>",
  proje: "◆",
};

type Kontrol = "dogru" | "eksik" | null;

// Sertifika numarası üretir
function sertifikaNoUret(metin: string) {
  let h = 5381;
  for (let i = 0; i < metin.length; i++) {
    h = ((h << 5) + h + metin.charCodeAt(i)) >>> 0;
  }
  const kod = h.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `KDX-${new Date().getFullYear()}-${kod}`;
}

/* ================================================================== */
/*  GÖREV ÖN KOŞULLARI: PDF okuma onayı + seviye testi                  */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/*  AYARLAR                                                            */
/* ------------------------------------------------------------------ */

type SeviyeAyar = {
  soruSayisi: number; // testte sorulacak soru sayısı
  gecmeYuzdesi: number; // geçmek için gereken en düşük puan (%)
  minOkumaSn: number; // PDF açıldıktan sonra onay kutusunun açılması için beklenecek süre
};

// Kursun seviyesine göre test zorluğu
const SEVIYE_AYARLARI: Record<string, SeviyeAyar> = {
  Başlangıç: { soruSayisi: 5, gecmeYuzdesi: 60, minOkumaSn: 60 },
  Orta: { soruSayisi: 8, gecmeYuzdesi: 70, minOkumaSn: 90 },
  İleri: { soruSayisi: 10, gecmeYuzdesi: 80, minOkumaSn: 120 },
};

const VARSAYILAN_AYAR = SEVIYE_AYARLARI["Orta"];

const seviyeAyariBul = (seviye: string) =>
  SEVIYE_AYARLARI[seviye] ?? VARSAYILAN_AYAR;

type SeviyeSorusu = {
  soru: string;
  secenekler: string[];
  dogru: number; // doğru seçeneğin indeksi (0'dan başlar)
};

/*
 * PDF'lerden elle yazılmış sorular.
 * Bir kurs için buraya soru eklenirse test bu sorulardan çekilir;
 * eklenmezse sorular kursun müfredatındaki "teori" metinlerinden otomatik üretilir.
 *
 * Örnek:
 * "sifirdan-react": [
 *   {
 *     soru: "React'te bir bileşene hafıza kazandıran hook hangisidir?",
 *     secenekler: ["useEffect", "useState", "useRef", "useMemo"],
 *     dogru: 1,
 *   },
 * ],
 */
const OZEL_SEVIYE_SORULARI: Record<string, SeviyeSorusu[]> = {};

/* ------------------------------------------------------------------ */
/*  SORU ÜRETİMİ                                                       */
/* ------------------------------------------------------------------ */

type KaynakAdim = { id: number; baslik: string; teori: string };

function karistir<T>(dizi: T[]): T[] {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}

const ozet = (teori: string) => teori.split("\n\n")[0].trim();

function secenekleriKaristir(soru: SeviyeSorusu): SeviyeSorusu {
  const sirali = karistir(soru.secenekler.map((metin, i) => ({ metin, i })));
  return {
    soru: soru.soru,
    secenekler: sirali.map((x) => x.metin),
    dogru: sirali.findIndex((x) => x.i === soru.dogru),
  };
}

function seviyeSorulariUret(
  slug: string,
  adimlar: KaynakAdim[],
  adet: number
): SeviyeSorusu[] {
  const ozel = OZEL_SEVIYE_SORULARI[slug];
  if (ozel && ozel.length > 0) {
    return karistir(ozel).slice(0, adet).map(secenekleriKaristir);
  }

  const havuz = adimlar.filter((x) => x.teori.trim().length > 0);
  if (havuz.length < 2) return [];

  return karistir(havuz)
    .slice(0, adet)
    .map((adim, sira) => {
      const secenekler = karistir([
        adim,
        ...karistir(havuz.filter((x) => x.id !== adim.id)).slice(0, 3),
      ]);
      const dogru = secenekler.findIndex((x) => x.id === adim.id);

      // Sorular iki tipte, sırayla:
      // 1) Açıklama verilir, hangi konuya ait olduğu sorulur.
      // 2) Konu verilir, onu doğru anlatan açıklama sorulur.
      return sira % 2 === 0
        ? {
            soru: `Aşağıdaki açıklama hangi konuya aittir?\n“${ozet(adim.teori)}”`,
            secenekler: secenekler.map((x) => x.baslik),
            dogru,
          }
        : {
            soru: `“${adim.baslik}” konusunu doğru anlatan ifade hangisidir?`,
            secenekler: secenekler.map((x) => ozet(x.teori)),
            dogru,
          };
    });
}

/* ------------------------------------------------------------------ */
/*  DURUM (localStorage)                                               */
/* ------------------------------------------------------------------ */

type PdfOnayKaydi = { tarih: string };
type TestKaydi = {
  gecti: boolean;
  puan: number;
  tarih: string;
  deneme: number;
};

function oku<T>(anahtar: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(anahtar) || "null") as T | null;
  } catch {
    return null;
  }
}

function yaz(anahtar: string, deger: unknown) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch {
    /* localStorage hatası yoksayılır */
  }
}

/**
 * Görevlere erişim için ön koşulların (PDF onayı + seviye testi) durumunu tutar.
 * eskiIlerlemeVar: bu özellik eklenmeden önce görev tamamlamış öğrenciler kilitlenmesin diye.
 */
function useKursOnKosul(
  slug: string,
  email: string,
  pdfVar: boolean,
  eskiIlerlemeVar: boolean
) {
  const anahtar = useCallback(
    (tur: string) => `kurslar:${tur}:${email}:${slug}`,
    [email, slug]
  );

  const [pdfOnay, setPdfOnay] = useState<PdfOnayKaydi | null>(null);
  const [pdfAcilis, setPdfAcilis] = useState<number | null>(null);
  const [test, setTest] = useState<TestKaydi | null>(null);

  useEffect(() => {
    setPdfOnay(oku<PdfOnayKaydi>(anahtar("pdfOnay")));
    setPdfAcilis(oku<number>(anahtar("pdfAcilis")));
    setTest(oku<TestKaydi>(anahtar("seviyeTesti")));
  }, [anahtar]);

  const pdfAcildi = () => {
    if (pdfAcilis) return; // süre ilk açılıştan itibaren sayılır
    const simdi = Date.now();
    setPdfAcilis(simdi);
    yaz(anahtar("pdfAcilis"), simdi);
  };

  const pdfOnayla = () => {
    const kayit = { tarih: new Date().toISOString() };
    setPdfOnay(kayit);
    yaz(anahtar("pdfOnay"), kayit);
  };

  const testKaydet = (gecti: boolean, puan: number) => {
    const kayit: TestKaydi = {
      gecti,
      puan,
      tarih: new Date().toISOString(),
      deneme: (test?.deneme ?? 0) + 1,
    };
    setTest(kayit);
    yaz(anahtar("seviyeTesti"), kayit);
  };

  const pdfTamam = !pdfVar || !!pdfOnay || eskiIlerlemeVar;
  const testTamam = !!test?.gecti || eskiIlerlemeVar;

  return {
    pdfOnay,
    pdfAcilis,
    test,
    pdfTamam,
    testTamam,
    erisimAcik: pdfTamam && testTamam,
    pdfAcildi,
    pdfOnayla,
    testKaydet,
  };
}

type KursOnKosulDurumu = ReturnType<typeof useKursOnKosul>;

/* ------------------------------------------------------------------ */
/*  BİLEŞEN                                                            */
/* ------------------------------------------------------------------ */

type Props = {
  slug: string;
  seviye: string;
  pdfUrl?: string;
  adimlar: KaynakAdim[];
  durum: KursOnKosulDurumu;
  onTestGecti?: (puan: number) => void;
};

const tarihYaz = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

function KursOnKosul({
  slug,
  seviye,
  pdfUrl,
  adimlar,
  durum,
  onTestGecti,
}: Props) {
  const t = useCeviri();
  const ayar = seviyeAyariBul(seviye);

  /* --- 1. adım: PDF okuma süresi --- */
  const [simdi, setSimdi] = useState(() => Date.now());
  const [kabul, setKabul] = useState(false);

  const kalanSn = durum.pdfAcilis
    ? Math.max(0, ayar.minOkumaSn - Math.floor((simdi - durum.pdfAcilis) / 1000))
    : ayar.minOkumaSn;

  useEffect(() => {
    if (!durum.pdfAcilis || durum.pdfOnay || kalanSn === 0) return;
    const zamanlayici = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(zamanlayici);
  }, [durum.pdfAcilis, durum.pdfOnay, kalanSn]);

  const sureDoldu = !!durum.pdfAcilis && kalanSn === 0;
  const dakikaSaniye = `${Math.floor(kalanSn / 60)}:${String(kalanSn % 60).padStart(2, "0")}`;

  /* --- 2. adım: seviye testi --- */
  const [sorular, setSorular] = useState<SeviyeSorusu[] | null>(null);
  const [secimler, setSecimler] = useState<Record<number, number>>({});
  const [sonuc, setSonuc] = useState<{ dogru: number; puan: number; gecti: boolean } | null>(null);

  const soruAdedi = useMemo(
    () => Math.min(ayar.soruSayisi, (OZEL_SEVIYE_SORULARI[slug]?.length || adimlar.length)),
    [ayar.soruSayisi, slug, adimlar.length]
  );

  const testeBasla = () => {
    setSorular(seviyeSorulariUret(slug, adimlar, ayar.soruSayisi));
    setSecimler({});
    setSonuc(null);
  };

  const hepsiCevaplandi =
    !!sorular && sorular.length > 0 && sorular.every((_, i) => i in secimler);

  const testiBitir = () => {
    if (!sorular || !hepsiCevaplandi) return;
    const dogru = sorular.filter((s, i) => secimler[i] === s.dogru).length;
    const puan = Math.round((dogru / sorular.length) * 100);
    const gecti = puan >= ayar.gecmeYuzdesi;
    setSonuc({ dogru, puan, gecti });
    durum.testKaydet(gecti, puan);
    if (gecti) onTestGecti?.(puan);
  };

  const pdfAdimDurumu = durum.pdfTamam ? "tamam" : "aktif";
  const testAdimDurumu = !durum.pdfTamam ? "kilitli" : durum.testTamam ? "tamam" : "aktif";

  return (
    <section className="onKosul">
      <div className="ust">
        <span className="ustEtiket">{t("BAŞLAMADAN ÖNCE")}</span>
        <h2>{t("Görevlere erişim için 2 adım")}</h2>
        <p>
          {t(
            "Görevler, kursun PDF ders notlarına dayanır. Önce notları okuyup onaylaman, ardından kursun seviyesine göre hazırlanan kısa testi geçmen gerekiyor."
          )}
        </p>
      </div>

      <div className="adimlar">
        {/* ============ 1. ADIM: PDF ============ */}
        <div className={`adim ${pdfAdimDurumu}`}>
          <div className="adimBas">
            <span className="no">{durum.pdfTamam ? "✓" : "1"}</span>
            <div>
              <strong>{t("Ders notlarını oku ve onayla")}</strong>
              <small>
                {t(
                  !pdfUrl
                    ? "Bu kurs için PDF ders notu yok, bu adım atlandı."
                    : durum.pdfOnay
                    ? `Onaylandı · ${tarihYaz(durum.pdfOnay.tarih)}`
                    : `PDF'i açtıktan sonra en az ${Math.round(ayar.minOkumaSn / 60 * 10) / 10} dk okuma süresi gerekir.`
                )}
              </small>
            </div>
          </div>

          {pdfUrl && !durum.pdfTamam && (
            <div className="adimIcerik">
              <div className="pdfButonlar">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btnAna"
                  onClick={durum.pdfAcildi}
                >
                  {t("PDF'i Aç")}
                </a>
                <a href={pdfUrl} download className="btnIkinci" onClick={durum.pdfAcildi}>
                  {t("İndir")}
                </a>
                {durum.pdfAcilis && !sureDoldu && (
                  <span className="sayac">
                    {t("Kalan okuma süresi:")} <b>{dakikaSaniye}</b>
                  </span>
                )}
              </div>

              <label className={`sozlesme ${!sureDoldu ? "pasif" : ""}`}>
                <input
                  type="checkbox"
                  checked={kabul}
                  disabled={!sureDoldu}
                  onChange={(e) => setKabul(e.target.checked)}
                />
                <span>
                  {t(
                    "Kursun PDF ders notlarını okudum. Görevlerin bu notlara dayandığını, seviye testinin bu notlardan sorulacağını ve görevlere testi geçtikten sonra erişebileceğimi kabul ediyorum."
                  )}
                </span>
              </label>

              <button
                type="button"
                className="btnAna"
                disabled={!kabul || !sureDoldu}
                onClick={durum.pdfOnayla}
              >
                {t("Okudum, Onaylıyorum")}
              </button>

              {!durum.pdfAcilis && (
                <p className="not">{t("Onay kutusu, PDF'i açtıktan ve okuma süresi dolduktan sonra aktif olur.")}</p>
              )}
            </div>
          )}
        </div>

        {/* ============ 2. ADIM: SEVİYE TESTİ ============ */}
        <div className={`adim ${testAdimDurumu}`}>
          <div className="adimBas">
            <span className="no">{testAdimDurumu === "tamam" ? "✓" : testAdimDurumu === "kilitli" ? "🔒" : "2"}</span>
            <div>
              <strong>
                {t("Seviye testi")} · {t(seviye)}
              </strong>
              <small>
                {t(
                  testAdimDurumu === "kilitli"
                    ? "Ders notlarını onayladıktan sonra açılır."
                    : `${soruAdedi} soru · Geçme notu %${ayar.gecmeYuzdesi}${
                        durum.test && !durum.test.gecti
                          ? ` · Son deneme: %${durum.test.puan}`
                          : ""
                      }`
                )}
              </small>
            </div>
          </div>

          {testAdimDurumu === "aktif" && (
            <div className="adimIcerik">
              {!sorular && (
                <button type="button" className="btnAna" onClick={testeBasla}>
                  {t(durum.test ? "Testi Yeniden Başlat" : "Teste Başla")}
                </button>
              )}

              {sorular && sorular.length === 0 && (
                <p className="not">{t("Bu kurs için test sorusu üretilemedi. Lütfen eğitmenle iletişime geç.")}</p>
              )}

              {sorular && sorular.length > 0 && !sonuc && (
                <div className="test">
                  {sorular.map((s, i) => (
                    <div className="soru" key={i} role="radiogroup" aria-labelledby={`soru-baslik-${i}`}>
                      <div className="soruBaslik" id={`soru-baslik-${i}`}>
                        <span className="soruNo">{i + 1}</span>
                        <span className="soruMetin">{t(s.soru)}</span>
                      </div>
                      {s.secenekler.map((secenek, j) => (
                        <label
                          key={j}
                          className={`secenek ${secimler[i] === j ? "secili" : ""}`}
                        >
                          <input
                            type="radio"
                            name={`soru-${i}`}
                            checked={secimler[i] === j}
                            onChange={() => setSecimler({ ...secimler, [i]: j })}
                          />
                          <span>{t(secenek)}</span>
                        </label>
                      ))}
                    </div>
                  ))}

                  <div className="testAlt">
                    <span>
                      {t(Object.keys(secimler).length)}/{t(sorular.length)} {t("soru cevaplandı")}
                    </span>
                    <button
                      type="button"
                      className="btnAna"
                      disabled={!hepsiCevaplandi}
                      onClick={testiBitir}
                    >
                      {t("Testi Bitir")}
                    </button>
                  </div>
                </div>
              )}

              {sonuc && !sonuc.gecti && (
                <div className="sonuc basarisiz">
                  <strong>
                    {t(`Puanın %${sonuc.puan} (${sonuc.dogru}/${sorular?.length ?? 0})`)}
                  </strong>
                  <p>
                    {t(
                      `Geçmek için en az %${ayar.gecmeYuzdesi} gerekiyor. Ders notlarını tekrar gözden geçirip yeniden dene; her denemede sorular değişir.`
                    )}
                  </p>
                  <div className="pdfButonlar">
                    {pdfUrl && (
                      <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btnIkinci">
                        {t("Notlara Dön")}
                      </a>
                    )}
                    <button type="button" className="btnAna" onClick={testeBasla}>
                      {t("Yeniden Dene")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .onKosul {
          margin: 16px 0;
          padding: 24px;
          border: 1px solid var(--mavi-cizgi);
          border-radius: 20px;
          background: linear-gradient(180deg, rgba(37, 99, 235, 0.08), rgba(37, 99, 235, 0.02)), var(--yuzey);
          scroll-margin-top: 84px;
        }
        .ustEtiket {
          color: var(--mavi);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }
        .ust h2 { margin: 4px 0 6px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
        .ust p { margin: 0 0 18px; color: var(--soluk); font-size: 14px; line-height: 1.6; max-width: 760px; }

        .adimlar { display: flex; flex-direction: column; gap: 10px; }
        .adim {
          padding: 16px 18px;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--yuzey);
        }
        .adim.aktif { border-color: var(--mavi-cizgi); }
        .adim.kilitli { opacity: 0.55; }
        .adimBas { display: flex; align-items: center; gap: 14px; }
        .adimBas > div { display: flex; flex-direction: column; gap: 3px; }
        .adimBas strong { font-size: 15px; font-weight: 600; }
        .adimBas small { color: var(--cok-soluk); font-size: 12px; }
        .no {
          display: grid;
          place-items: center;
          flex: 0 0 34px;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          font-size: 13px;
          font-weight: 700;
        }
        .adim.tamam .no { color: var(--yesil); background: rgba(52, 211, 153, 0.12); }

        .adimIcerik { margin-top: 16px; padding-left: 48px; display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
        .pdfButonlar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        .sayac { color: var(--soluk); font-size: 13px; }
        .sayac b { color: var(--metin); font-variant-numeric: tabular-nums; }

        .btnAna, .btnIkinci {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          padding: 0 18px;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          border-radius: 10px;
          transition: filter 0.15s, background 0.15s, border-color 0.15s, opacity 0.15s;
        }
        .btnAna {
          color: var(--tm-fff-0f172a);
          background: linear-gradient(180deg, var(--mavi), var(--mavi-koyu));
          border: 1px solid rgba(147, 197, 253, 0.3);
        }
        .btnAna:hover:not(:disabled) { filter: brightness(1.08); }
        .btnAna:disabled { opacity: 0.45; cursor: not-allowed; }
        .btnIkinci { color: var(--metin); background: transparent; border: 1px solid var(--cizgi); }
        .btnIkinci:hover { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }

        .sozlesme {
          display: flex;
          gap: 10px;
          max-width: 720px;
          padding: 12px 14px;
          color: var(--metin);
          font-size: 13px;
          line-height: 1.6;
          border: 1px solid var(--cizgi);
          border-radius: 12px;
          background: var(--tm-rgba7112006-rgba25525525509);
          cursor: pointer;
        }
        .sozlesme.pasif { opacity: 0.55; cursor: not-allowed; }
        .sozlesme input { margin-top: 3px; accent-color: var(--mavi-koyu); }
        .not { margin: 0; color: var(--cok-soluk); font-size: 12px; }

        .test { display: flex; flex-direction: column; gap: 12px; width: 100%; }
        .soru {
          margin: 0;
          padding: 14px 16px;
          border: 1px solid var(--cizgi);
          border-radius: 12px;
          background: var(--tm-rgba7112006-rgba25525525509);
        }
        .soruBaslik { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
        .soruNo {
          display: grid;
          place-items: center;
          flex: 0 0 24px;
          height: 24px;
          border-radius: 7px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          font-size: 12px;
          font-weight: 700;
        }
        .soruMetin { font-size: 14px; font-weight: 600; line-height: 1.55; white-space: pre-line; }
        .secenek {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          padding: 9px 12px;
          margin-top: 6px;
          color: var(--tm-b3bccb-334155);
          font-size: 13px;
          line-height: 1.55;
          border: 1px solid var(--cizgi);
          border-radius: 10px;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
        }
        .secenek:hover { border-color: var(--mavi-cizgi); }
        .secenek.secili { border-color: var(--mavi); background: var(--mavi-soft); color: var(--metin); }
        .secenek input { margin-top: 3px; accent-color: var(--mavi-koyu); }
        .testAlt { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: var(--soluk); font-size: 13px; }

        .sonuc { width: 100%; padding: 14px 16px; border-radius: 12px; }
        .sonuc strong { font-size: 15px; }
        .sonuc p { margin: 6px 0 12px; font-size: 13px; line-height: 1.6; color: var(--soluk); }
        .sonuc.basarisiz {
          border: 1px solid var(--tm-rgba248113113022-rgba2203838022);
          background: rgba(248, 113, 113, 0.08);
        }
        .sonuc.basarisiz strong { color: var(--tm-fca5a5-b91c1c); }

        @media (max-width: 640px) {
          .onKosul { padding: 18px; }
          .adimIcerik { padding-left: 0; }
          .testAlt { flex-direction: column; align-items: stretch; }
        }
      `}</style>
    </section>
  );
}

/* ================================================================== */

export default function KursDetaySayfasi() {
  const t = useCeviri();
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const kurs = kursDetaylari.find((item) => item.slug === slug);
  const pdfUrl = kursPdfMap[slug];

  const [acikBolum, setAcikBolum] = useState(0);
  const [seciliAdim, setSeciliAdim] = useState<number | null>(null);
  const [cevaplar, setCevaplar] = useState<Record<number, string>>({});
  const [kontrol, setKontrol] = useState<Kontrol>(null);
  const [ipucuAcik, setIpucuAcik] = useState(false);
  const [tamamlanan, setTamamlanan] = useState<number[]>([]);
  const [satinAlindi, setSatinAlindi] = useState(false);
  const [bildirim, setBildirim] = useState<{
    baslik: string;
    mesaj: string;
    giris?: boolean;
    basari?: boolean;
    sertifika?: boolean;
    gorevler?: boolean;
  } | null>(null);
  const [sertifika, setSertifika] = useState<{
    tarih: string;
    no: string;
  } | null>(null);
  const [sertifikaAcik, setSertifikaAcik] = useState(false);
  const calismaRef = useRef<HTMLElement | null>(null);
  const onKosulRef = useRef<HTMLDivElement | null>(null);

  const kullaniciAdiGetir = () => sertifikaAdiBul(aktifKullanici());

  const ilerlemeKey = useMemo(() => {
    const email = aktifKullanici()?.email?.trim().toLowerCase() || "misafir";
    return `kurslar:ilerleme:${email}:${slug}`;
  }, [slug]);

  const sertifikaKey = useMemo(() => {
    const email = aktifKullanici()?.email?.trim().toLowerCase() || "misafir";
    return `kurslar:sertifika:${email}:${slug}`;
  }, [slug]);

  useEffect(() => {
    const satinAlmaKontrol = () => {
      try {
        const liste = JSON.parse(
          localStorage.getItem("satinAlinanKurslar") || "[]"
        );
        const girisYapildi = !!aktifKullanici();
        setSatinAlindi(
          girisYapildi &&
            Array.isArray(liste) &&
            liste.some((k: { id?: string | number }) => String(k?.id) === slug)
        );
      } catch {
        setSatinAlindi(false);
      }
    };

    satinAlmaKontrol();
    window.addEventListener("odeme-guncellendi", satinAlmaKontrol);
    window.addEventListener("auth-degisti", satinAlmaKontrol);
    window.addEventListener("storage", satinAlmaKontrol);
    return () => {
      window.removeEventListener("odeme-guncellendi", satinAlmaKontrol);
      window.removeEventListener("auth-degisti", satinAlmaKontrol);
      window.removeEventListener("storage", satinAlmaKontrol);
    };
  }, [slug]);

  useEffect(() => {
    try {
      const kayit = JSON.parse(localStorage.getItem(ilerlemeKey) || "[]");
      if (Array.isArray(kayit)) setTamamlanan(kayit);
    } catch {
      setTamamlanan([]);
    }
  }, [ilerlemeKey]);

  const tumAdimlar = useMemo(
    () => (kurs ? kurs.mufredat.flatMap((bolum) => bolum.adimlar) : []),
    [kurs]
  );

  // Görevlere erişim ön koşulları: PDF okuma onayı + seviye testi
  const kullaniciEmail = useMemo(
    () => aktifKullanici()?.email?.trim().toLowerCase() || "misafir",
    [slug]
  );
  const onKosul = useKursOnKosul(
    slug,
    kullaniciEmail,
    !!pdfUrl,
    tamamlanan.length > 0
  );
  const erisimAcik = satinAlindi && onKosul.erisimAcik;

  const toplamAdim = tumAdimlar.length;
  const toplamBolum = kurs?.mufredat.length ?? 0;
  const gorevSayisi = toplamAdim;
  const toplamOkuma = useMemo(
    () =>
      tumAdimlar.reduce(
        (toplam, adim) => toplam + (parseInt(adim.okuma, 10) || 0),
        0
      ),
    [tumAdimlar]
  );
  const yuzde =
    toplamAdim === 0
      ? 0
      : Math.round((tamamlanan.length / toplamAdim) * 100);

  const kursTamam =
    toplamAdim > 0 && tumAdimlar.every((x) => tamamlanan.includes(x.id));

  useEffect(() => {
    if (!satinAlindi || !kursTamam || !kurs) {
      setSertifika(null);
      return;
    }

    try {
      let kayit = JSON.parse(localStorage.getItem(sertifikaKey) || "null");

      if (!kayit) {
        const email = aktifKullanici()?.email?.trim().toLowerCase() || "misafir";
        const tarih = new Date().toISOString();
        kayit = { tarih, no: sertifikaNoUret(email + slug + tarih) };
      }

      const zengin = {
        ...kayit,
        baslik: kurs.baslik,
        egitmen: kurs.egitmen,
        unvan: kurs.unvan,
      };

      localStorage.setItem(sertifikaKey, JSON.stringify(zengin));
      localStorage.setItem(`kurslar:sertifika:${slug}`, JSON.stringify(zengin));
      setSertifika(zengin);
    } catch {
      setSertifika({
        tarih: new Date().toISOString(),
        no: sertifikaNoUret(slug),
      });
    }
  }, [satinAlindi, kursTamam, sertifikaKey, slug, kurs]);

  const aktifAdim = erisimAcik
    ? tumAdimlar.find((adim) => adim.id === seciliAdim) ?? null
    : null;

  const onKosulaGit = () => {
    setTimeout(() => {
      onKosulRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };
  const aktifIndex = aktifAdim
    ? tumAdimlar.findIndex((adim) => adim.id === aktifAdim.id)
    : -1;

  const adimSec = (adim: DersAdimi) => {
    if (!satinAlindi) {
      setBildirim({
        baslik: "Kurs kilitli",
        mesaj: "Derslere erişmek için önce kursu satın almalısın.",
      });
      return;
    }

    if (!onKosul.pdfTamam) {
      setBildirim({
        baslik: "Önce ders notları",
        mesaj: "Görevlere başlamadan önce kursun PDF ders notlarını okuyup onaylamalısın.",
      });
      onKosulaGit();
      return;
    }

    if (!onKosul.testTamam) {
      setBildirim({
        baslik: "Seviye testi gerekli",
        mesaj: "Görevlere erişmek için önce kursun seviye testini geçmelisin.",
      });
      onKosulaGit();
      return;
    }

    setSeciliAdim(adim.id);
    setKontrol(null);
    setIpucuAcik(false);
    setCevaplar((onceki) =>
      adim.id in onceki ? onceki : { ...onceki, [adim.id]: adim.baslangic }
    );
    setTimeout(() => {
      calismaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const gorevKontrolEt = () => {
    if (!aktifAdim || !kurs || !erisimAcik) return;

    const cevap = (cevaplar[aktifAdim.id] ?? "").toLowerCase();
    const tamam = aktifAdim.anahtar.every((k) =>
      cevap.includes(k.toLowerCase())
    );

    setKontrol(tamam ? "dogru" : "eksik");

    if (tamam && !tamamlanan.includes(aktifAdim.id)) {
      const guncel = [...tamamlanan, aktifAdim.id];
      setTamamlanan(guncel);

      if (tumAdimlar.every((x) => guncel.includes(x.id))) {
        setBildirim({
          baslik: "Tebrikler!",
          mesaj: "Kursu tamamladın. Sertifikan hazır.",
          basari: true,
          sertifika: true,
        });
      }

      const yeniYuzde = Math.round((guncel.length / toplamAdim) * 100);

      try {
        localStorage.setItem(ilerlemeKey, JSON.stringify(guncel));

        const kKursKey = "profil:kurslar";
        const mevcutKurslar = JSON.parse(localStorage.getItem(kKursKey) || "[]");

        const kursIndex = mevcutKurslar.findIndex((k: any) => k.slug === slug || String(k.id) === String(slug));

        const kursVerisi = {
          id: slug,
          slug: slug,
          title: kurs.baslik,
          progress: yeniYuzde,
          updatedAt: Date.now(),
        };

        let yeniKurslar;
        if (kursIndex >= 0) {
          yeniKurslar = [...mevcutKurslar];
          yeniKurslar[kursIndex] = kursVerisi;
        } else {
          yeniKurslar = [...mevcutKurslar, kursVerisi];
        }

        localStorage.setItem(kKursKey, JSON.stringify(yeniKurslar));
        window.dispatchEvent(new Event("kurslar-guncellendi"));
      } catch {
        /* localStorage hatası yoksayılır */
      }
    }
  };

  const sonrakiAdim = () => {
    const sonraki = tumAdimlar[aktifIndex + 1];
    if (!sonraki) return;

    const bolumIndex = kurs!.mufredat.findIndex((b) =>
      b.adimlar.some((x) => x.id === sonraki.id)
    );
    setAcikBolum(bolumIndex);
    adimSec(sonraki);
  };

  const sepeteEkle = () => {
    if (!kurs) return;

    if (!aktifKullanici()) {
      setBildirim({
        baslik: "Giriş gerekli",
        mesaj: "Kursu sepete eklemek için önce giriş yapmalısın.",
        giris: true,
      });
      return;
    }

    try {
      const email =
        aktifKullanici()?.email?.trim().toLowerCase() || "misafir";

      const key = `kurslar:sepet:${email}`;

      const mevcutSepet = JSON.parse(localStorage.getItem(key) || "[]");

      const yeniKurs = {
        slug: kurs.slug,
        baslik: kurs.baslik,
        kategori: kurs.kategori,
        egitmen: kurs.egitmen,
        fiyat: kurs.fiyat,
      };

      if (
        !mevcutSepet.some(
          (item: { slug: string }) => item.slug === kurs.slug
        )
      ) {
        localStorage.setItem(
          key,
          JSON.stringify([...mevcutSepet, yeniKurs])
        );

        window.dispatchEvent(new Event("sepet-degisti"));
      }

      setBildirim({
        baslik: "Sepete eklendi",
        mesaj: "Kurs sepetinize eklendi!",
        basari: true,
      });
    } catch {
      setBildirim({
        baslik: "Hata",
        mesaj: "Sepete eklenirken bir hata oluştu.",
      });
    }
  };

  if (!kurs) {
    return (
      <main className="notFound">
        <div className="notFoundCard">
          <div className="notFoundIcon">?</div>
          <h1>{t("Kurs bulunamadı")}</h1>
          <p>{t("Bu kurs için henüz bir müfredat oluşturulmamış.")}</p>
          <Link href="/kurslar" className="notFoundLink">{t("Kurslara Dön")}</Link>
        </div>
        <style jsx>{`
          .notFound {
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 30px;
            background: radial-gradient(800px circle at 50% 0%, rgba(37, 99, 235, 0.16), transparent 55%), var(--tm-070b14-f5f7fb);
            color: var(--tm-e5e9f0-0f172a);
          }
          .notFoundCard {
            width: min(440px, 100%);
            padding: 40px;
            text-align: center;
            border: 1px solid rgba(148, 163, 184, 0.12);
            border-radius: 22px;
            background: var(--tm-0e1422-ffffff);
            box-shadow: 0 30px 80px -30px var(--tm-rgba00006-rgba152342018);
          }
          .notFoundIcon {
            width: 56px;
            height: 56px;
            margin: 0 auto 18px;
            display: grid;
            place-items: center;
            border-radius: 16px;
            background: rgba(59, 130, 246, 0.12);
            color: var(--tm-93c5fd-1d4ed8);
            font-size: 26px;
            font-weight: 700;
          }
          h1 { margin: 0 0 8px; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; }
          p { margin: 0 0 26px; color: var(--tm-8b95a7-475569); }
          .notFoundCard :global(.notFoundLink) {
            display: inline-flex;
            align-items: center;
            height: 44px;
            padding: 0 20px;
            border-radius: 11px;
            color: #fff;
            background: linear-gradient(180deg, #3b82f6, #2563eb);
            border: 1px solid rgba(147, 197, 253, 0.3);
            text-decoration: none;
            font-weight: 600;
          }
        `}</style>
      </main>
    );
  }

  const baslangicHarfleri = kurs.egitmen
    .split(" ")
    .map((isim) => isim[0])
    .join("")
    .slice(0, 2);

  return (
    <main className="sayfa">
      <div className="arkaPlan" />
      <div className="isik isik1" />
      <div className="isik isik2" />

      <div className="container">
        <Link href="/kurslar" className="geri">
          <span aria-hidden="true">←</span>
          {t("Tüm kurslar")}
        </Link>

        <section className="hero">
          <div className="heroSol">
            <div className="etiketler">
              <span className="kategori">{t(kurs.kategori)}</span>
              <span className="seviye">{t(kurs.seviyeAd)}</span>
            </div>

            <h1>{t(kurs.baslik)}</h1>

            <p className="aciklama">{t(kurs.aciklama)}</p>

            <div className="egitmenSatiri">
              <div className="avatar">{t(baslangicHarfleri)}</div>
              <div>
                <span>{t("Bu kursu veren eğitmen")}</span>
                <strong>{t(kurs.egitmen)}</strong>
                <small>{t(kurs.unvan)}</small>
              </div>
            </div>
          </div>

          <div className="heroSag">
            <div className="fiyat">{t(kurs.fiyat)}</div>
            <div className="fiyatAlt">{t("Tek seferlik ödeme · Süresiz erişim")}</div>

            {satinAlindi ? (
              <div className="garanti">
                <span>✓</span>
                {t(
                  erisimAcik
                    ? "Bu kursa erişimin açık. Aşağıdan derslere başlayabilirsin."
                    : "Kursu satın aldın. Görevlere başlamadan önce ders notlarını okuyup seviye testini geçmelisin."
                )}
              </div>
            ) : (
              <>
                <button type="button" className="anaButon" onClick={sepeteEkle}>
                  {t("Sepete Ekle")}
                  <span aria-hidden="true">→</span>
                </button>
                <div className="garanti">
                  <span>✓</span>
                  {t("Kursa erişim satın alma sonrası kullanılabilir.")}
                </div>
              </>
            )}
          </div>
        </section>

        {/* --- ÖN KOŞULLAR: PDF onayı + seviye testi --- */}
        {satinAlindi && !onKosul.erisimAcik && (
          <div ref={onKosulRef}>
            <KursOnKosul
              slug={slug}
              seviye={kurs.seviyeAd}
              pdfUrl={pdfUrl}
              adimlar={tumAdimlar}
              durum={onKosul}
              onTestGecti={(puan) =>
                setBildirim({
                  baslik: "Seviye testini geçtin!",
                  mesaj: `Puanın %${puan}. Görevler açıldı, müfredattan ilk adıma başlayabilirsin.`,
                  basari: true,
                  gorevler: true,
                })
              }
            />
          </div>
        )}

        {/* --- KURS NOTLARI --- */}
        {(!satinAlindi || onKosul.erisimAcik) && (
        <section className="notlar">
          <div className="notlarIkon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6M8 13h8M8 17h5" />
            </svg>
          </div>

          <div className="notlarMetin">
            <h3>{t("Kurs notları ve kaynaklar")}</h3>
            <p>
              {t(!satinAlindi
                ? "PDF ders notları, kursu satın alan öğrencilere açılır."
                : pdfUrl
                ? "Bu kursa ait PDF notları hazır. Tarayıcıda açabilir ya da indirebilirsin."
                : "Bu kurs için henüz PDF ders notu eklenmedi.")}
            </p>
          </div>

          {satinAlindi && pdfUrl ? (
            <div className="notlarButonlar">
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="pdfAna">
                {t("Görüntüle")}
              </a>
              <a href={pdfUrl} download className="pdfIkinci">
                {t("İndir")}
              </a>
            </div>
          ) : !satinAlindi ? (
            <span className="kilitRozet">{t("🔒 Kilitli")}</span>
          ) : null}
        </section>
        )}

        <section className="istatistikler">
          <div className="istatistik">
            <span className="istatistikIcon">✎</span>
            <div>
              <strong>{t(toplamAdim)} {t("Ders Adımı")}</strong>
              <span>{t("Okuma + uygulama")}</span>
            </div>
          </div>

          <div className="istatistik">
            <span className="istatistikIcon">&lt;/&gt;</span>
            <div>
              <strong>{t(gorevSayisi)} {t("Pratik Görevi")}</strong>
              <span>{t("Yaparak öğren")}</span>
            </div>
          </div>

          <div className="istatistik">
            <span className="istatistikIcon">★</span>
            <div>
              <strong>{t(kurs.puan)}.0</strong>
              <span>{t("Kurs puanı")}</span>
            </div>
          </div>

          <div className="istatistik">
            <span className="istatistikIcon">♙</span>
            <div>
              <strong>{t(kurs.ogrenci)}</strong>
              <span>{t("Öğrenci")}</span>
            </div>
          </div>
        </section>

        <section className="icerikGrid">
          <div className="mufredatAlani">
            <div className="baslikSatiri">
              <div>
                <span className="ustBaslik">{t("KURS İÇERİĞİ")}</span>
                <h2>{t("Müfredat")}</h2>
              </div>

              <div className="mufredatOzet">
                <span>{t(toplamBolum)} {t("Bölüm")}</span>
                <span>{t(toplamAdim)} {t("Adım")}</span>
              </div>
            </div>

            <div className="ilerleme">
              <div className="ilerlemeUst">
                <span>{t("İlerlemen")}</span>
                <strong>
                  {t(tamamlanan.length)}/{t(toplamAdim)} · %{t(yuzde)}
                </strong>
              </div>
              <div className="ilerlemeCubuk">
                <div
                  className="ilerlemeDolu"
                  style={{ width: `${yuzde}%` }}
                />
              </div>

              <div className="sertifikaSatir">
                {sertifika ? (
                  <>
                    <span>{t("Kursu tamamladın.")}</span>
                    <button
                      type="button"
                      className="sertifikaLink"
                      onClick={() => setSertifikaAcik(true)}
                    >
                      {t("Sertifikayı görüntüle →")}
                    </button>
                  </>
                ) : (
                  <span>{t("Sertifika, tüm adımlar tamamlanınca açılır.")}</span>
                )}
              </div>
            </div>

            <div className="mufredatListe">
              {kurs.mufredat.map((bolum, index) => {
                const acik = acikBolum === index;
                const bolumTamam = bolum.adimlar.filter((x) =>
                  tamamlanan.includes(x.id)
                ).length;

                return (
                  <div
                    className={`bolum ${acik ? "acik" : ""}`}
                    key={bolum.bolumBaslik}
                  >
                    <button
                      type="button"
                      className="bolumBaslik"
                      aria-expanded={acik}
                      onClick={() => setAcikBolum(acik ? -1 : index)}
                    >
                      <div className="bolumSol">
                        <span className="bolumNo">
                          {t(String(index + 1).padStart(2, "0"))}
                        </span>
                        <div>
                          <strong>{t(bolum.bolumBaslik)}</strong>
                          <span>
                            {t(bolumTamam)}/{t(bolum.adimlar.length)} {t("adım tamamlandı")}
                          </span>
                        </div>
                      </div>
                      <span className="ok" aria-hidden="true">{t(acik ? "−" : "+")}</span>
                    </button>

                    {acik && (
                      <div className="dersler">
                        {bolum.adimlar.map((adim) => {
                          const bitti = tamamlanan.includes(adim.id);

                          return (
                            <button
                              type="button"
                              className={`ders ${
                                seciliAdim === adim.id && erisimAcik
                                  ? "secili"
                                  : ""
                              } ${!erisimAcik ? "kilitli" : ""}`}
                              key={adim.id}
                              aria-disabled={!erisimAcik || undefined}
                              onClick={() => adimSec(adim)}
                            >
                              <span
                                className={`adimIkon ${bitti ? "bitti" : ""}`}
                              >
                                {t(!erisimAcik
                                  ? "🔒"
                                  : bitti
                                  ? "✓"
                                  : turIkon[adim.tur])}
                              </span>

                              <span className="dersBilgi">
                                <strong>{t(adim.baslik)}</strong>
                                <small>
                                  {t(!satinAlindi
                                    ? "Kursu satın aldıktan sonra açılır"
                                    : !erisimAcik
                                    ? "Ders notlarını onaylayıp seviye testini geçince açılır"
                                    : adim.talimat)}
                                </small>
                              </span>

                              <span className={`tur tur-${adim.tur}`}>
                                {t(turEtiket[adim.tur])}
                              </span>

                              <span className="okuma">{t(adim.okuma)}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="yanPanel">
            <div className="panel">
              <div className="panelBaslik">
                <span className="panelEtiket">{t("KURSA DAHİL")}</span>
                <h3>{t("Bu eğitimde")}</h3>
              </div>

              <ul>
                <li>
                  <span>✓</span>
                  {t(toplamAdim)} {t("interaktif ders adımı")}
                </li>
                <li>
                  <span>✓</span>
                  {t("PDF ders notları + seviye testi")}
                </li>
                <li>
                  <span>✓</span>
                  {t("Her adımda kısa teori + pratik görevi")}
                </li>
                <li>
                  <span>✓</span>
                  {t("Anında geri bildirim")}
                </li>
                <li>
                  <span>✓</span>
                  {t("İlerleme takibi")}
                </li>
                <li>
                  <span>✓</span>
                  {t("Gerçek proje çalışmaları")}
                </li>
              </ul>
            </div>

            <div className="panel egitmenPanel">
              <span className="panelEtiket">{t("EĞİTMEN")}</span>
              <div className="egitmenBuyuk">{t(baslangicHarfleri)}</div>
              <h3>{t(kurs.egitmen)}</h3>
              <p>{t(kurs.unvan)}</p>

              <Link
                href={`/egitmenler/${kurs.slug}`}
                className="egitmenLink"
              >
                {t("Eğitmeni İncele")}
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="panel bilgiPanel">
              <div>
                <span>{t("Seviye")}</span>
                <strong>{t(kurs.seviyeAd)}</strong>
              </div>
              <div>
                <span>{t("Kategori")}</span>
                <strong>{t(kurs.kategori)}</strong>
              </div>
              <div>
                <span>{t("Toplam Adım")}</span>
                <strong>{t(toplamAdim)}</strong>
              </div>
              <div>
                <span>{t("Tahmini Okuma")}</span>
                <strong>~{t(toplamOkuma)} {t("dk")}</strong>
              </div>
            </div>
          </aside>
        </section>

        {aktifAdim && (
          <section className="calisma" ref={calismaRef}>
            <div className="calismaUst">
              <div>
                <span className="onizlemeEtiket">
                  {t("ADIM")}{" "}{t(aktifIndex + 1)} / {t(toplamAdim)} ·{" "}
                  {t(turEtiket[aktifAdim.tur].toUpperCase())}
                </span>
                <h2>{t(aktifAdim.baslik)}</h2>
              </div>
              <span className="okuma">{t(aktifAdim.okuma)}</span>
            </div>

            <div className="calismaGovde">
              <div className="teoriKutu">
                <h4>{t("📖 Kısa Bilgi")}</h4>
                {aktifAdim.teori.split("\n\n").map((paragraf, i) => (
                  <p key={i}>{t(paragraf)}</p>
                ))}
              </div>

              <div className="gorevKutu">
                <h4>{t("🎯 Görev")}</h4>
                <p className="talimat">{t(aktifAdim.talimat)}</p>

                <textarea
                  className="editor"
                  spellCheck={false}
                  value={cevaplar[aktifAdim.id] ?? ""}
                  onChange={(e) => {
                    setCevaplar({
                      ...cevaplar,
                      [aktifAdim.id]: e.target.value,
                    });
                    setKontrol(null);
                  }}
                  placeholder={t("Cevabını buraya yaz...")}
                  rows={8}
                />

                {kontrol === "dogru" && (
                  <div className="sonuc dogru">
                    {t("✓ Harika! Görevi tamamladın.")}
                  </div>
                )}

                {kontrol === "eksik" && (
                  <div className="sonuc eksik">
                    {t("Henüz tam değil. Cevabını gözden geçirip tekrar dene.")}
                  </div>
                )}

                {ipucuAcik && (
                  <div className="ipucu">💡 {t(aktifAdim.ipucu)}</div>
                )}

                <div className="butonSatiri">
                  <button
                    type="button"
                    className="kontrolButon"
                    onClick={gorevKontrolEt}
                  >
                    {t("Kontrol Et")}
                  </button>

                  <button
                    type="button"
                    className="ikinciButon"
                    onClick={() => setIpucuAcik((v) => !v)}
                  >
                    {t(ipucuAcik ? "İpucunu Gizle" : "İpucu Göster")}
                  </button>

                  {kontrol === "dogru" && aktifIndex < toplamAdim - 1 && (
                    <button
                      type="button"
                      className="ikinciButon sonraki"
                      onClick={sonrakiAdim}
                    >
                      {t("Sonraki Adım →")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {sertifika && (
        <SertifikaModal
          acik={sertifikaAcik}
          onKapat={() => setSertifikaAcik(false)}
          ad={kullaniciAdiGetir()}
          kursBaslik={kurs.baslik}
          tarih={sertifika.tarih}
          no={sertifika.no}
          egitmen={kurs.egitmen}
          unvan={kurs.unvan}
        />
      )}

      {bildirim && (
        <div className="modalArka" onClick={() => setBildirim(null)}>
          <div
            className="modalKutu"
            role="alertdialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`modalIkon ${bildirim.basari ? "basari" : ""}`}>
              {t(bildirim.basari
                ? "✓"
                : bildirim.giris
                ? "🔒"
                : "!")}
            </div>

            <div className="modalBaslik">{t(bildirim.baslik)}</div>
            <div className="modalMesaj">{t(bildirim.mesaj)}</div>

            <div className="modalButonlar">
              {bildirim.giris && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => router.push("/giris")}
                >
                  {t("Giriş Yap")}
                </button>
              )}

              {bildirim.gorevler && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => {
                    setBildirim(null);
                    const ilk =
                      tumAdimlar.find((x) => !tamamlanan.includes(x.id)) ??
                      tumAdimlar[0];
                    if (!ilk) return;
                    setAcikBolum(
                      kurs.mufredat.findIndex((b) =>
                        b.adimlar.some((x) => x.id === ilk.id)
                      )
                    );
                    adimSec(ilk);
                  }}
                >
                  {t("Görevlere Başla")}
                </button>
              )}

              {bildirim.basari && !bildirim.sertifika && !bildirim.gorevler && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => router.push("/sepet")}
                >
                  {t("Sepete Git")}
                </button>
              )}

              {bildirim.sertifika && (
                <button
                  type="button"
                  className="modalAna"
                  onClick={() => {
                    setBildirim(null);
                    setSertifikaAcik(true);
                  }}
                >
                  {t("Sertifikayı Gör")}
                </button>
              )}

              <button
                type="button"
                className="modalIkinci"
                onClick={() => setBildirim(null)}
              >
                {t(bildirim.giris ? "Vazgeç" : "Tamam")}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        * { box-sizing: border-box; }

        /* ===== Renk paleti ===== */
        .sayfa {
          --mavi: var(--tm-3b82f6-1d4ed8);
          --mavi-koyu: #2563eb;
          --mavi-acik: var(--tm-93c5fd-1d4ed8);
          --mavi-soft: rgba(59, 130, 246, 0.12);
          --mavi-cizgi: rgba(59, 130, 246, 0.35);
          --yuzey: var(--tm-0e1422-ffffff);
          --yuzey-2: var(--tm-121a2b-ffffff);
          --cizgi: rgba(148, 163, 184, 0.12);
          --metin: var(--tm-e5e9f0-0f172a);
          --soluk: var(--tm-8b95a7-475569);
          --cok-soluk: var(--tm-5f6b7f-64748b);
          --yesil: var(--tm-34d399-059669);

          position: relative;
          min-height: 100vh;
          overflow: hidden;
          padding: 28px 20px 100px;
          color: var(--metin);
          background:
            radial-gradient(900px circle at 80% -10%, rgba(37, 99, 235, 0.14), transparent 60%),
            var(--tm-070b14-f5f7fb);
        }
        .arkaPlan {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.18;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: linear-gradient(to bottom, black, transparent 60%);
        }
        .isik {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.07;
          pointer-events: none;
          background: var(--mavi);
        }
        .isik1 { top: 260px; left: -200px; }
        .isik2 { top: 760px; right: -200px; }
        .container {
          position: relative;
          z-index: 1;
          width: min(1180px, 100%);
          margin: 0 auto;
        }

        /* ===== Geri bağlantısı ===== */
        .container :global(.geri) {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 22px;
          padding: 8px 12px 8px 10px;
          color: var(--soluk);
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          border-radius: 10px;
          transition: color 0.15s, background 0.15s;
        }
        .container :global(.geri:hover) {
          color: var(--metin);
          background: var(--mavi-soft);
        }
        .container :global(.geri span) {
          transition: transform 0.2s;
        }
        .container :global(.geri:hover span) {
          transform: translateX(-3px);
        }

        /* ===== Hero ===== */
        .hero {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 32px;
          padding: 40px;
          border: 1px solid var(--cizgi);
          border-radius: 24px;
          background: linear-gradient(180deg, var(--yuzey-2), var(--yuzey));
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.04) inset, 0 30px 80px -30px var(--tm-rgba00006-rgba152342018);
        }
        .etiketler { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
        .kategori, .seviye {
          display: inline-flex;
          align-items: center;
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
        }
        .kategori {
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border: 1px solid var(--mavi-cizgi);
        }
        .seviye {
          color: var(--soluk);
          background: rgba(148, 163, 184, 0.08);
          border: 1px solid var(--cizgi);
        }
        h1 {
          max-width: 800px;
          margin: 0;
          font-size: clamp(34px, 4.6vw, 54px);
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -0.035em;
        }
        .aciklama {
          max-width: 720px;
          margin: 18px 0 28px;
          color: var(--soluk);
          font-size: 17px;
          line-height: 1.7;
        }
        .egitmenSatiri { display: flex; align-items: center; gap: 12px; }
        .avatar, .egitmenBuyuk {
          display: grid;
          place-items: center;
          font-weight: 700;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border: 1px solid var(--mavi-cizgi);
        }
        .avatar { width: 44px; height: 44px; border-radius: 12px; font-size: 14px; }
        .egitmenSatiri > div:last-child { display: flex; flex-direction: column; }
        .egitmenSatiri span { margin-bottom: 1px; color: var(--cok-soluk); font-size: 11px; }
        .egitmenSatiri strong { font-size: 14px; font-weight: 600; }
        .egitmenSatiri small { color: var(--soluk); font-size: 12px; }

        /* Fiyat kartı */
        .heroSag {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 24px;
          border: 1px solid var(--cizgi);
          border-radius: 18px;
          background: var(--tm-rgba7112005-rgba25525525509);
        }
        .fiyat { font-size: 40px; font-weight: 700; letter-spacing: -0.03em; line-height: 1; }
        .fiyatAlt { margin: 6px 0 20px; color: var(--cok-soluk); font-size: 12px; }

        /* Ana buton */
        .anaButon {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          height: 52px;
          padding: 0 18px;
          overflow: hidden;
          color: var(--tm-fff-0f172a);
          font-size: 15px;
          font-weight: 600;
          letter-spacing: -0.01em;
          cursor: pointer;
          background: linear-gradient(180deg, var(--mavi), var(--mavi-koyu));
          border: 1px solid rgba(147, 197, 253, 0.3);
          border-radius: 12px;
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.18) inset,
            0 10px 28px -10px rgba(37, 99, 235, 0.7);
          transition: transform 0.15s, box-shadow 0.2s, filter 0.2s;
        }
        .anaButon:hover {
          filter: brightness(1.08);
          transform: translateY(-1px);
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.2) inset,
            0 14px 34px -10px rgba(37, 99, 235, 0.85);
        }
        .anaButon:active { transform: translateY(0); }
        .anaButon span { transition: transform 0.2s; }
        .anaButon:hover span { transform: translateX(4px); }
        .anaButon::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(110deg, transparent 35%, var(--tm-rgba255255255022-rgba152342014) 50%, transparent 65%);
          transform: translateX(-100%);
          transition: transform 0.7s;
        }
        .anaButon:hover::after { transform: translateX(100%); }

        .garanti {
          display: flex;
          gap: 8px;
          margin-top: 14px;
          color: var(--soluk);
          font-size: 12px;
          line-height: 1.5;
        }
        .garanti span { color: var(--yesil); font-weight: 700; }

        /* ===== Kurs notları ===== */
        .notlar {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 16px 0;
          padding: 18px 20px;
          border: 1px solid var(--cizgi);
          border-radius: 18px;
          background: var(--yuzey);
        }
        .notlarIkon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 46px;
          height: 46px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border-radius: 12px;
        }
        .notlarMetin { flex: 1; min-width: 0; }
        .notlarMetin h3 { margin: 0 0 3px; font-size: 15px; font-weight: 600; }
        .notlarMetin p { margin: 0; color: var(--soluk); font-size: 13px; }
        .notlarButonlar { display: flex; gap: 8px; }
        .pdfAna, .pdfIkinci {
          display: inline-flex;
          align-items: center;
          height: 38px;
          padding: 0 16px;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          border-radius: 10px;
          transition: background 0.15s, border-color 0.15s, filter 0.15s;
        }
        .pdfAna {
          color: var(--tm-fff-0f172a);
          background: var(--mavi-koyu);
          border: 1px solid rgba(147, 197, 253, 0.25);
        }
        .pdfAna:hover { filter: brightness(1.1); }
        .pdfIkinci {
          color: var(--metin);
          background: transparent;
          border: 1px solid var(--cizgi);
        }
        .pdfIkinci:hover { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }
        .kilitRozet {
          flex-shrink: 0;
          padding: 6px 12px;
          color: var(--soluk);
          font-size: 12px;
          border: 1px solid var(--cizgi);
          border-radius: 999px;
        }

        /* ===== İstatistikler ===== */
        .istatistikler {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          margin: 0 0 40px;
          overflow: hidden;
          border: 1px solid var(--cizgi);
          border-radius: 18px;
          background: var(--yuzey);
        }
        .istatistik {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 20px;
          border-right: 1px solid var(--cizgi);
        }
        .istatistik:last-child { border-right: 0; }
        .istatistikIcon {
          display: grid;
          place-items: center;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          color: var(--mavi-acik);
          background: var(--mavi-soft);
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
        }
        .istatistik div { display: flex; flex-direction: column; gap: 1px; }
        .istatistik strong { font-size: 15px; font-weight: 600; }
        .istatistik span:last-child { color: var(--cok-soluk); font-size: 12px; }

        /* ===== Müfredat ===== */
        .icerikGrid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 28px;
          align-items: start;
        }
        .baslikSatiri {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 16px;
        }
        .ustBaslik, .panelEtiket, .onizlemeEtiket {
          color: var(--mavi);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }
        .baslikSatiri h2 { margin: 4px 0 0; font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
        .mufredatOzet { display: flex; gap: 6px; }
        .mufredatOzet span {
          padding: 6px 10px;
          color: var(--soluk);
          font-size: 12px;
          border: 1px solid var(--cizgi);
          border-radius: 8px;
        }
        .ilerleme {
          margin-bottom: 14px;
          padding: 14px 16px;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--yuzey);
        }
        .ilerlemeUst {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          color: var(--soluk);
          font-size: 12px;
        }
        .ilerlemeUst strong { color: var(--metin); font-weight: 600; }
        .ilerlemeCubuk {
          height: 6px;
          overflow: hidden;
          border-radius: 99px;
          background: rgba(148, 163, 184, 0.1);
        }
        .ilerlemeDolu {
          height: 100%;
          border-radius: 99px;
          background: linear-gradient(90deg, var(--mavi-koyu), #60a5fa);
          box-shadow: 0 0 12px rgba(59, 130, 246, 0.5);
          transition: width 0.4s ease;
        }
        .mufredatListe { display: flex; flex-direction: column; gap: 8px; }
        .bolum {
          overflow: hidden;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--yuzey);
          transition: border-color 0.2s;
        }
        .bolum.acik { border-color: var(--mavi-cizgi); }
        .bolumBaslik {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 16px 18px;
          color: var(--metin);
          text-align: left;
          cursor: pointer;
          background: transparent;
          border: 0;
        }
        .bolumBaslik:hover { background: rgba(59, 130, 246, 0.04); }
        .bolumSol { display: flex; align-items: center; gap: 14px; }
        .bolumNo {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          color: var(--mavi-acik);
          font-family: ui-monospace, Consolas, monospace;
          font-size: 12px;
          font-weight: 600;
          background: var(--mavi-soft);
          border-radius: 10px;
        }
        .bolumSol div { display: flex; flex-direction: column; gap: 3px; }
        .bolumSol strong { font-size: 14px; font-weight: 600; }
        .bolumSol span { color: var(--cok-soluk); font-size: 12px; }
        .ok { color: var(--soluk); font-size: 20px; }
        .dersler { padding: 0 8px 8px; }
        .ders {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 10px;
          color: var(--metin);
          text-align: left;
          cursor: pointer;
          background: transparent;
          border: 0;
          border-top: 1px solid rgba(148, 163, 184, 0.06);
          border-radius: 10px;
          transition: background 0.15s;
        }
        .ders:hover { background: rgba(59, 130, 246, 0.06); }
        .ders.secili {
          background: var(--mavi-soft);
          box-shadow: inset 3px 0 0 var(--mavi);
        }
        .ders.kilitli { opacity: 0.7; cursor: not-allowed; }
        .adimIkon {
          display: grid;
          place-items: center;
          flex: 0 0 32px;
          width: 32px;
          height: 32px;
          color: var(--mavi-acik);
          font-size: 11px;
          font-weight: 700;
          background: var(--mavi-soft);
          border-radius: 9px;
        }
        .adimIkon.bitti { color: var(--yesil); background: rgba(52, 211, 153, 0.12); }
        .dersBilgi { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }
        .dersBilgi strong { font-size: 13px; font-weight: 600; line-height: 1.4; }
        .dersBilgi small { color: var(--cok-soluk); font-size: 12px; line-height: 1.4; }
        .tur, .okuma {
          flex: 0 0 auto;
          padding: 4px 8px;
          font-size: 11px;
          font-weight: 600;
          border-radius: 6px;
        }
        .okuma { color: var(--soluk); font-weight: 500; background: rgba(148, 163, 184, 0.08); }
        .tur-teori { color: var(--tm-a5b4fc-4f46e5); background: rgba(129, 140, 248, 0.1); }
        .tur-kod { color: var(--mavi-acik); background: var(--mavi-soft); }
        .tur-proje { color: var(--tm-7dd3fc-0369a1); background: rgba(14, 165, 233, 0.12); }

        /* ===== Yan panel ===== */
        .yanPanel { position: sticky; top: 84px; display: flex; flex-direction: column; gap: 12px; }
        .panel {
          padding: 22px;
          border: 1px solid var(--cizgi);
          border-radius: 16px;
          background: var(--yuzey);
        }
        .panelBaslik h3 { margin: 4px 0 16px; font-size: 19px; font-weight: 600; }
        .panel ul { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
        .panel li { display: flex; align-items: flex-start; gap: 10px; color: var(--soluk); font-size: 13px; line-height: 1.5; }
        .panel li span { color: var(--mavi); font-weight: 700; }
        .egitmenPanel { text-align: center; }
        .egitmenBuyuk { width: 60px; height: 60px; margin: 14px auto 12px; font-size: 18px; border-radius: 16px; }
        .egitmenPanel h3 { margin: 0; font-size: 16px; font-weight: 600; }
        .egitmenPanel p { margin: 4px 0 16px; color: var(--cok-soluk); font-size: 12px; }
        .panel :global(.egitmenLink) {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 40px;
          color: var(--metin);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid var(--cizgi);
          border-radius: 10px;
          transition: border-color 0.15s, background 0.15s;
        }
        .panel :global(.egitmenLink:hover) { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }
        .bilgiPanel { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 12px; }
        .bilgiPanel div { display: flex; flex-direction: column; gap: 4px; }
        .bilgiPanel span { color: var(--cok-soluk); font-size: 11px; }
        .bilgiPanel strong { color: var(--metin); font-size: 13px; font-weight: 600; }

        /* ===== Çalışma alanı ===== */
        .calisma {
          margin-top: 32px;
          padding: 26px;
          border: 1px solid var(--mavi-cizgi);
          border-radius: 20px;
          background: linear-gradient(180deg, rgba(37, 99, 235, 0.08), rgba(37, 99, 235, 0.02)), var(--yuzey);
          scroll-margin-top: 84px;
        }
        .calismaUst { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 20px; }
        .calismaUst h2 { margin: 6px 0 0; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; }
        .calismaGovde { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .teoriKutu, .gorevKutu {
          padding: 20px;
          border: 1px solid var(--cizgi);
          border-radius: 14px;
          background: var(--tm-rgba7112006-rgba25525525509);
        }
        .teoriKutu h4, .gorevKutu h4 { margin: 0 0 12px; font-size: 14px; font-weight: 600; }
        .teoriKutu p { margin: 0 0 12px; color: var(--tm-b3bccb-334155); font-size: 14px; line-height: 1.75; }
        .talimat { margin: 0 0 14px; color: var(--metin); font-size: 14px; line-height: 1.65; }
        .editor {
          width: 100%;
          padding: 14px;
          color: var(--metin);
          font-family: "Fira Code", Consolas, monospace;
          font-size: 13px;
          line-height: 1.6;
          background: var(--tm-050810-ffffff);
          border: 1px solid var(--cizgi);
          border-radius: 12px;
          outline: none;
          resize: vertical;
          caret-color: var(--mavi);
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .editor:focus { border-color: var(--mavi-cizgi); box-shadow: 0 0 0 3px var(--mavi-soft); }
        .sonuc { margin-top: 12px; padding: 10px 14px; font-size: 13px; font-weight: 600; border-radius: 10px; }
        .sonuc.dogru { color: var(--tm-6ee7b7-047857); background: rgba(52, 211, 153, 0.08); border: 1px solid var(--tm-rgba52211153025-rgba5150105025); }
        .sonuc.eksik { color: var(--tm-fca5a5-b91c1c); background: rgba(248, 113, 113, 0.08); border: 1px solid var(--tm-rgba248113113022-rgba2203838022); }
        .ipucu {
          margin-top: 12px;
          padding: 10px 14px;
          color: var(--mavi-acik);
          font-size: 13px;
          background: var(--mavi-soft);
          border: 1px solid var(--mavi-cizgi);
          border-radius: 10px;
        }
        .butonSatiri { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
        .kontrolButon, .ikinciButon, .modalAna, .modalIkinci {
          height: 42px;
          padding: 0 18px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border-radius: 10px;
          transition: filter 0.15s, transform 0.15s, border-color 0.15s, background 0.15s;
        }
        .kontrolButon, .modalAna {
          color: var(--tm-fff-0f172a);
          background: linear-gradient(180deg, var(--mavi), var(--mavi-koyu));
          border: 1px solid rgba(147, 197, 253, 0.3);
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.15) inset, 0 8px 20px -10px rgba(37, 99, 235, 0.7);
        }
        .kontrolButon:hover, .modalAna:hover { filter: brightness(1.08); transform: translateY(-1px); }
        .ikinciButon, .modalIkinci {
          color: var(--metin);
          background: transparent;
          border: 1px solid var(--cizgi);
        }
        .ikinciButon:hover, .modalIkinci:hover { border-color: var(--mavi-cizgi); background: var(--mavi-soft); }
        .ikinciButon.sonraki { color: var(--mavi-acik); border-color: var(--mavi-cizgi); }

        /* Klavye odağı */
        button:focus-visible, a:focus-visible {
          outline: 2px solid var(--mavi);
          outline-offset: 2px;
        }

        /* ===== Modal ===== */
        .modalArka {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(3, 6, 14, 0.72);
          backdrop-filter: blur(6px);
        }
        .modalKutu {
          width: min(400px, 100%);
          padding: 30px 26px 24px;
          text-align: center;
          background: var(--yuzey-2);
          border: 1px solid var(--cizgi);
          border-radius: 20px;
          box-shadow: 0 30px 80px var(--tm-rgba000055-rgba152342018);
        }
        .modalIkon {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          margin: 0 auto 16px;
          color: var(--mavi-acik);
          font-size: 22px;
          font-weight: 700;
          background: var(--mavi-soft);
          border-radius: 16px;
        }
        .modalIkon.basari { color: var(--yesil); background: rgba(52, 211, 153, 0.12); }
        .modalBaslik { margin-bottom: 8px; color: var(--tm-f8fafc-0f172a); font-size: 19px; font-weight: 700; }
        .modalMesaj { margin-bottom: 22px; color: var(--soluk); font-size: 14px; line-height: 1.6; }
        .modalButonlar { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }

        .sertifikaSatir {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 10px;
          color: var(--cok-soluk);
          font-size: 12px;
        }
        .sertifikaLink {
          padding: 0;
          color: var(--mavi-acik);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          background: none;
          border: 0;
        }
        .sertifikaLink:hover { color: #bfdbfe; text-decoration: underline; }

        /* ===== Mobil ===== */
        @media (max-width: 960px) {
          .hero { grid-template-columns: 1fr; padding: 28px; }
          .icerikGrid { grid-template-columns: 1fr; }
          .yanPanel { position: static; }
          .calismaGovde { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .sayfa { padding: 20px 14px 80px; }
          .hero { padding: 22px; border-radius: 18px; }
          .istatistikler { grid-template-columns: 1fr 1fr; }
          .istatistik:nth-child(2) { border-right: 0; }
          .istatistik:nth-child(-n + 2) { border-bottom: 1px solid var(--cizgi); }
          .notlar { flex-wrap: wrap; }
          .notlarButonlar { width: 100%; }
          .notlarButonlar a { flex: 1; justify-content: center; }
          .tur { display: none; }
          .baslikSatiri { flex-direction: column; align-items: flex-start; }
        }
        @media (prefers-reduced-motion: reduce) {
          .anaButon::after { display: none; }
          * { transition: none !important; }
        }
      `}</style>
    </main>
  );
}