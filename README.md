# KODİX — Online Yazılım Eğitim Platformu

KODİX, yazılım öğrenmek isteyen öğrencilerle bilgisini paylaşmak isteyen eğitmenleri bir araya getiren bir online eğitim platformudur. Her eğitmenin kendi kursu ve ders notları vardır. Öğrenciler kursun adımlarını tamamladıkça ilerlemelerini takip eder, kursu bitirdiklerinde ise kendi adlarına bir **sertifika** alırlar.

Next.js, React ve TypeScript ile geliştirilmiştir.

<!-- Ekran görüntüsü eklemek için: görselleri public/ekran/ klasörüne koyup aşağıdaki satırın başındaki işaretleri kaldırın.
![Ana sayfa](public/ekran/anasayfa.png)
-->

## Özellikler

### Öğrenciler için
- **20 kurs, 10 kategori:** Web geliştirme, programlama, mobil, veri bilimi, yapay zekâ, siber güvenlik, tasarım, DevOps, oyun geliştirme ve veritabanları
- **Adım adım ders akışı:** Her kurs bölümlere ve adımlara ayrılır; tamamlanan dersler işaretlenir ve ilerleme çubuğunda gösterilir
- **İnteraktif görevler:** Derslerde okuma içerikleri, kod yazma görevleri, quiz'ler ve projeler bulunur
- **PDF ders notları:** Her kursun eğitmen tarafından hazırlanmış indirilebilir notları
- **Sertifika:** Kursu tamamlayan öğrenciye adına ve sertifika numarasına özel sertifika
- **Favoriler ve sepet:** Kursları favorilere ekleme ve sepete atma
- **Hesabım ve profil sayfaları:** Kayıt olma, giriş yapma, şifre yenileme

### Eğitmenler için
- Her eğitmenin uzmanlık alanını, deneyimini ve verdiği kursları gösteren kendi detay sayfası
- Öğrenci ve eğitmen olmak üzere iki ayrı kullanıcı rolü

### Yönetici (Admin) paneli
- Şifre korumalı admin girişi (imzalı oturum çerezi ile)
- Kurs ekleme, düzenleme ve silme
- Kayıtlı kullanıcıları ve giriş kayıtlarını görüntüleme
- Admin şifresini değiştirme

### Genel
- **Yapay zekâ asistanı:** Google Gemini ile çalışan, sadece KODİX ve kurslar hakkındaki soruları yanıtlayan sohbet asistanı (Gemini'ye ulaşılamazsa hazır yanıtlarla devam eder)
- **Çoklu dil:** Türkçe, İngilizce ve Fransızca
- **Koyu / açık tema**
- **Ek sayfalar:** Blog, Hakkımızda, İletişim, Yardım, Gizlilik Politikası ve Kullanım Şartları
- **Erişilebilirlik (WCAG 2.2 AA):** Klavye odak halkası, "içeriğe atla" bağlantısı, etiketli form alanları, AA kontrastlı renk paleti ve "hareketi azalt" ayarına uyum

## Güvenlik

Ayrıntılar için [GUVENLIK.md](GUVENLIK.md) dosyasına bakın. Özetle:

- **Sunucu tarafı kimlik doğrulama:** Şifreler scrypt + tuz ile özetlenir; oturum HttpOnly, SameSite=Lax, imzalı bir çerezde tutulur; rol sunucu tarafından verilir
- **Erişim denetimi:** Her API uç noktası kendi yetki kontrolünü yapar (401/403); kullanıcı yalnızca kendi kaydını değiştirebilir (IDOR/BOLA koruması)
- **Sunucu tarafında sertifika:** Görev cevapları ve ilerleme sunucuda doğrulanır; sertifika yalnızca bütün adımlar tamamlanınca verilir ve numarası `/api/sertifika/dogrula` ile doğrulanabilir
- **Güvenli dosya yükleme:** Profil fotoğrafı için boyut, MIME beyaz listesi, sihirli bayt denetimi, sunucunun ürettiği rastgele ad ve web kökü dışında depolama
- **API güvenliği:** Yanıtlarda en az veri, mass assignment koruması, hız sınırı, CSRF/köken denetimi, iç ayrıntı sızdırmayan hata iletileri
- **Güvenlik başlıkları:** Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy

## Kullanılan Teknolojiler

| Alan | Teknoloji |
| --- | --- |
| Framework | Next.js 16.4 (App Router) |
| Arayüz | React 19, CSS Modules, Tailwind CSS 4 |
| Dil | TypeScript |
| Yapay zekâ | Google Gemini (`@google/genai`) |
| Veri | Sunucu tarafında JSON dosyaları (`data/`) |

## Kurulum

Bilgisayarınızda [Node.js](https://nodejs.org) (20 veya üzeri) kurulu olmalıdır.

```bash
git clone https://github.com/kilicmeleknur4-png/kodix-platform.git
cd kodix-platform
npm install
```

Proje klasöründe bir `.env.local` dosyası oluşturun:

```env
# Admin paneli girişi için şifre
ADMIN_PASSWORD=buraya-bir-sifre-yazin

# Oturum çerezlerini imzalamak için uzun, rastgele bir metin (önerilir)
ADMIN_SECRET=uzun-rastgele-bir-metin

# Yapay zekâ asistanı için Google Gemini API anahtarı (isteğe bağlı)
GEMINI_API_KEY=gemini-api-anahtariniz
```

Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Ardından tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın. Admin paneline `/admin` adresinden ulaşabilirsiniz.

## Proje Yapısı

```
app/
├── admin/          # Yönetici paneli
├── api/            # Sunucu tarafı API rotaları (admin, kurslar, sohbet asistanı)
├── kurslar/        # Kurs listesi ve kurs detay / ders sayfaları
├── egitmenler/     # Eğitmen listesi ve eğitmen detay sayfaları
├── blog/, sepet/, hesabim/, profil/, giris/, kayit/ ...
└── lib/            # Oturum, güvenlik ve veri yardımcıları
components/         # Navbar, footer, ders ekranı, sohbet asistanı vb.
data/               # Kurs ve kullanıcı kayıtları (JSON)
public/notlar/      # Kursların PDF ders notları
```

## Not

Bu proje bir eğitim / portfolyo projesidir. Hesaplar sunucuda JSON dosyalarında tutulmaktadır; gerçek kullanımda bir veritabanına taşınması planlanmaktadır.
