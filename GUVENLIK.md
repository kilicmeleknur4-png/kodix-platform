# KODİX — Güvenlik ve Erişilebilirlik Notları

Bu dosya, sitede uygulanan güvenlik ve erişilebilirlik önlemlerini, hangi dosyada olduklarını ve neyi önlediklerini özetler.

## 1. Kimlik doğrulama ve oturum

**Önceki durum:** Bütün hesaplar tarayıcının `localStorage` alanında tutuluyordu ve şifreler açık metindi. Giriş kontrolü de tarayıcıda yapılıyordu. Geliştirici Araçları'nı açan herkes şifreleri okuyabiliyor, kendine istediği rolü verebiliyordu.

**Şimdiki durum:**

| Önlem | Dosya |
| --- | --- |
| Kayıt, giriş ve çıkış sunucuda yapılır (`/api/auth/*`) | `app/api/auth/` |
| Şifreler **scrypt + rastgele tuz** ile özetlenir, açık metin saklanmaz | `app/lib/kullaniciHesap.ts` |
| Oturum, JavaScript'in okuyamadığı **HttpOnly**, **SameSite=Lax**, yayında **Secure** bir çerezdedir | `app/lib/kullaniciHesap.ts` |
| Çerez **HMAC ile imzalıdır**; elle yazılan veya değiştirilen çerez reddedilir | `app/lib/kullaniciHesap.ts` |
| Çıkışta hesabın oturum sürümü artırılır; kopyalanmış eski çerez de geçersiz olur | `app/api/auth/cikis/route.ts` |
| Kayıtlı olmayan e-posta ile yanlış şifre için **aynı ileti** verilir, yanıt süresi de eşitlenir (kullanıcı adı tespiti önlenir) | `app/api/auth/giris/route.ts` |
| **Kaba kuvvet koruması:** 15 dakikada 5 hatalı denemeden sonra 15 dakika kilit (429) | `app/api/auth/giris/route.ts` |
| Şifre kuralı sunucuda denetlenir: en az 8 karakter, harf ve rakam | `app/lib/kullaniciHesap.ts` |
| Eski sürümden kalan şifre listesi tarayıcıdan otomatik silinir | `app/auth.ts` |

## 2. Yetkilendirme ve erişim denetimi

| Önlem | Dosya |
| --- | --- |
| **Rol istemciden alınmaz.** Kayıt isteğine `"rol": "admin"` eklense bile yeni hesap öğrenci olur | `app/lib/kullaniciHesap.ts` |
| Arayüz, rolü sunucudan (`/api/auth/ben`) öğrenir. `localStorage`'daki rol elle değiştirilirse sayfa açılınca düzeltilir | `app/auth.ts`, `components/navbar.tsx` |
| Profil güncellemede hangi hesabın değişeceği **oturumdan** belirlenir, istekteki bir id ya da e-postadan değil (IDOR/BOLA koruması) | `app/api/auth/profil/route.ts` |
| Profil fotoğrafı yalnızca **sahibine** gösterilir; dosya adı istekten alınmaz | `app/api/profil/foto/route.ts` |
| Oturum yoksa **401**, admin uç noktalarında oturum yoksa **401**, çok fazla denemede **429** | tüm API dosyaları |
| Herkesin sahte giriş kaydı yazabildiği `/api/kullanici_olay` kaldırıldı; kayıtlar artık sunucu tarafından yazılır | `app/api/auth/*` |
| **Sertifika sunucuda verilir.** Eskiden tamamlanan adımlar ve sertifika `localStorage`'da tutuluyordu; F12'den bir satır eklemek kursu bitirmeden sertifika almaya yetiyordu. Artık görev cevabı sunucuda kontrol edilir, ilerleme hesaba bağlı olarak sunucuda saklanır ve sertifika ancak sunucudaki kayıtta **bütün adımlar** tamamsa verilir (aksi halde 403) | `app/api/ilerleme/route.ts`, `app/api/sertifika/route.ts`, `app/lib/ilerlemeDepo.ts` |
| Sertifika numarası tahmin edilemez (kriptografik rastgele, ör. `KDX-2026-K9P6WB44`). Herkes `/api/sertifika/dogrula?no=...` ile doğrulayabilir; yanıtta yalnızca ad, kurs ve tarih döner (e-posta, hesap kimliği dönmez) | `app/api/sertifika/dogrula/route.ts` |
| Hesabım ve Profil sayfalarındaki sertifika listesi yalnızca sunucudan okunur | `app/hesabim/page.tsx`, `app/profil/page.tsx` |

## 3. Güvenli dosya yükleme (profil fotoğrafı)

**Önceki durum:** Fotoğraf yalnızca tarayıcıda kontrol ediliyordu (`file.type.startsWith("image/")`). Bu kontrol Geliştirici Araçları'yla atlanabilir.

**Şimdiki durum:** `app/api/profil/foto/route.ts` dosyasında altı kapı uygulanır:

1. **Kimlik doğrulama, CSRF, hız sınırı:** Yalnızca giriş yapmış kullanıcı, kendi sitemizden, dakikada en fazla 10 yükleme
2. **Boyut:** En fazla 2 MB (413)
3. **Bildirilen tür:** Yalnızca `image/png` ve `image/jpeg`. **SVG kabul edilmez**, çünkü içinde script taşıyabilir (415)
4. **Gerçek içerik:** İlk baytlar PNG (`89 50 4E 47 0D 0A 1A 0A`) ya da JPEG (`FF D8 FF`) imzası taşımalı. Adı `.png` yapılmış bir HTML dosyası burada reddedilir (415)
5. **Adı sunucu üretir:** 32 rastgele hex karakter ve içerikten belirlenen uzantı. Kullanıcının dosya adı (`../../evil.html` gibi) hiç kullanılmaz
6. **Güvenli depolama ve sunum:** Dosya web kökünün (`public/`) **dışında**, `data/avatarlar/` içinde saklanır. Gösterilirken içerik türü beyaz listeden verilir ve `X-Content-Type-Options: nosniff` eklenir

Yeni fotoğraf yüklenince eskisi silinir.

## 4. API ve JSON güvenliği

| Önlem | Örnek |
| --- | --- |
| **En az veri:** Yanıtlarda şifre özeti, tuz ve iç kimlik dönmez; yalnızca ad, e-posta, rol, fotoğraf adresi döner | `ozet()` — `app/lib/kullaniciHesap.ts` |
| **Mass assignment koruması:** İstek gövdesindeki yalnızca beklenen alanlar okunur | `app/api/auth/profil/route.ts` |
| **Sunucu tarafı doğrulama:** Tip, uzunluk ve biçim kontrolü | `adDogrula()`, `EMAIL_KALIBI` |
| **CSRF / köken denetimi:** Durum değiştiren her istekte `Origin` kontrol edilir; admin olay kaydına da eklendi | `app/lib/guvenlik.ts` |
| **Hata iletileri iç ayrıntı sızdırmaz:** Tam dosya yolu ve hata metni yerine kısa kod döner; ayrıntı sunucu günlüğüne yazılır | `app/api/admin/olay/route.ts` |

## 5. React ve tarayıcı güvenliği

| Önlem | Dosya |
| --- | --- |
| Kullanıcının yazdığı bağlantılar (LinkedIn, GitHub, web sitesi) `URL` nesnesiyle ayrıştırılıp yalnızca `http:`/`https:` beyaz listesinden geçirilir; `javascript:` adresleri reddedilir | `app/profil/page.tsx` (`guvenliAdres`) |
| Dış bağlantılarda `rel="noopener noreferrer"` | `app/profil/page.tsx` |
| Gizli değerler (`ADMIN_PASSWORD`, `GEMINI_API_KEY`) yalnızca sunucuda okunur, `NEXT_PUBLIC_` öneki kullanılmaz; `.env*` dosyaları `.gitignore`'dadır | `.gitignore` |
| Şifre özetleri ve profil fotoğrafları depoya girmez | `.gitignore` |
| `layout.tsx` içindeki tek `dangerouslySetInnerHTML`, kullanıcı verisi içermeyen sabit tema betiğidir | `app/tercihBetigi.ts` |
| **Bağımlılık denetimi (`npm audit`):** Next.js 16.3.6'da kritik açıklar vardı (uzaktan kod çalıştırma dahil) → 16.4.6'ya yükseltildi. Kullanılmayan ve açıklı `mongoose` paketi kaldırıldı. Diğer dolaylı paketler `npm audit fix` ile güncellendi. Sonuç: **0 açık** | `package.json`, `package-lock.json` |

## 5b. XSS (siteler arası betik çalıştırma) koruması (Hafta 5)

XSS'in asıl çözümü **çıktı kodlamasıdır**; CSP ve HttpOnly hatayı düzeltmez, zararı sınırlar.

| Katman | Uygulama | Dosya |
| --- | --- | --- |
| **Çıktı kodlaması** (asıl çözüm) | Yorumlar, profil bilgileri, sohbet mesajları ve adlar React'in `{...}` yapısıyla basılır ve metin olarak kodlanır. Kullanıcı verisiyle `innerHTML`, `eval` veya `dangerouslySetInnerHTML` kullanılmaz | Tüm sayfalar |
| Girdi doğrulama | Ad soyad alanında `<` ve `>` sunucuda reddedilir | `app/lib/kullaniciHesap.ts` |
| Öznitelik bağlamı | Bağlantılarda yalnızca `http:`/`https:`; `javascript:` reddedilir | `app/profil/page.tsx`, `app/lib/kursDogrula.ts` |
| Depolanmış XSS (dosya) | SVG ve HTML yüklenemez; `nosniff` ile dosya HTML olarak çalışmaz | `app/api/profil/foto/route.ts` |
| CSP | Dış kaynaklardan script yüklenemez | `next.config.ts` |
| HttpOnly | Oturum çerezi `document.cookie` ile okunamaz | `app/lib/kullaniciHesap.ts` |

| Deneme | Sonuç |
| --- | --- |
| Ad soyad olarak `<script>alert(1)</script>` ile kayıt | 400 — "Ad soyad < veya > içeremez." ✓ |
| Eğitmen yorumuna `<img src=x onerror=…>` | Düz metin olarak göründü, çalışmadı ✓ |
| Sayfaya dış siteden script ekleme | CSP engelledi ✓ |
| Denemeler sırasında uyarı penceresi | Açılmadı ✓ |

## 6. Güvenlik başlıkları

`next.config.ts` her yanıta şunları ekler:

- `Content-Security-Policy`: Script, stil, resim ve bağlantılar yalnızca kendi sitemizden; `object-src 'none'`; `frame-ancestors 'none'`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` (clickjacking koruması)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: kamera, mikrofon ve konum kapalı
- `X-Powered-By` başlığı kapatıldı (sürüm bilgisi verilmez); yayında kaynak haritası yayımlanmaz

Not: Next.js satır içi script kullandığı için CSP'de `'unsafe-inline'` bulunur. Daha sıkı bir politika için nonce tabanlı CSP kullanılabilir.

## 7. Erişilebilirlik (WCAG 2.2 AA)

| Ölçüt | Yapılan |
| --- | --- |
| 1.4.3 Kontrast | Açık temada vurgu rengi `#0284c7` → `#0369a1` (4.1 → 5.9:1), yeşil düğme `#059669` → `#047857` (3.8 → 5.5:1), soluk metinler koyulaştırıldı. Açık temada okunmayan koyu blog/iletişim kartları düzeltildi (1.1:1 → okunur) |
| 1.4.1 Rengin kullanımı | Metin içindeki bağlantılar artık altı çizili |
| 2.4.7 Odak görünürlüğü | `outline: none` olan yerlerde klavye odağında 3 px halka görünür (`:focus-visible`) |
| 2.4.1 Blokları atlama | Her sayfada ilk Tab'da görünen "İçeriğe atla" bağlantısı |
| 2.4.2 Sayfa başlığı | Sitenin bir `<title>` başlığı var |
| 3.3.2 Etiketler | Kayıt ve Hesabım formlarındaki etiketler alanlara bağlandı (`htmlFor`/`id`); şifre kuralı `aria-describedby` ile okunur; hata iletileri `role="alert"` |
| 2.5.8 Hedef boyutu | Düğme ve form öğeleri en az 24×24 px |
| Hareket | `prefers-reduced-motion: reduce` açıksa animasyonlar kapanır |
| Gövde metni | 16 px'in üzerinde (1.05rem), satır yüksekliği 1.6 |

**Doğrulama:** axe-core ile 16 sayfa, koyu ve açık temada tarandı. İlk taramada 208 WCAG A/AA ihlali vardı, düzeltmelerden sonra **0**. Otomatik araçlar sorunların yalnızca bir kısmını bulur; klavye ve ekran okuyucu testi ayrıca elle yapılmalıdır.

## Test sonuçları (özet)

| Deneme | Beklenen | Sonuç |
| --- | --- | --- |
| Oturumsuz fotoğraf yükleme | 401 | 401 ✓ |
| `.png` adlı HTML dosyası | Reddedilmeli | 415 ✓ |
| SVG dosyası | Reddedilmeli | 415 ✓ |
| 3 MB dosya | Reddedilmeli | 413 ✓ |
| Başka siteden yükleme (CSRF) | Reddedilmeli | 403 ✓ |
| `../../evil.html` adlı geçerli PNG | Kabul, rastgele adla | `1bafda3f….png` ✓ |
| Fotoğraf yanıt başlıkları | `image/png` + `nosniff` | ✓ |
| Kayıtta `"rol":"admin"` gönderme | Öğrenci olmalı | `ogrenci` ✓ |
| Kurs bitmeden sertifika isteme | 403 | 403 ✓ |
| Yanlış görev cevabı | Adım kaydedilmemeli | `tamamlanan: []` ✓ |
| `localStorage`'a 12 adım ve sahte sertifika yazma | Sertifika görünmemeli | Görünmedi ✓ |
| 12 adımı doğru cevaplama | Sertifika verilmeli | `KDX-2026-…` ✓ |
| Başka öğrencinin sertifika listesi / ilerlemesi | Boş olmalı | Boş ✓ |
| Sahte sertifika numarası doğrulama | Geçersiz | 404 ✓ |
| `npm audit` | 0 açık | 0 ✓ |
| Profilde `"rol":"egitmen"` gönderme | Yok sayılmalı | `ogrenci` ✓ |
| İmzası bozuk çerez | 401 | 401 ✓ |
| Çıkıştan sonra eski çerez | 401 | 401 ✓ |
| 6 hatalı giriş | 5. denemeden sonra 429 | ✓ |
| `document.cookie` | Oturum çerezi görünmemeli | `""` ✓ |
| `localStorage` rolünü elle değiştirme | Sayfa yenilenince düzelmeli | ✓ |

## Bilinen sınırlar

- Hesaplar JSON dosyasında tutulur; gerçek kullanım için veritabanı gerekir. Vercel gibi dosya sistemi salt okunur ortamlarda `data/` klasörüne yazılamaz.
- "Şifremi unuttum" sayfası şu an yalnızca bir simülasyondur. Gerçek şifre sıfırlama, e-postaya gönderilen tek kullanımlık bir bağlantıyla yapılmalıdır.
- Hız sınırı sayaçları sunucu belleğindedir; sunucu yeniden başlarsa sıfırlanır.
- Satın alma ve ödeme şu an bir simülasyondur ve tarayıcıda tutulur; PDF okuma onayı ve seviye testi de tarayıcıda kontrol edilir. Sertifika kararı bunlardan bağımsız olarak sunucudaki görev kayıtlarına dayanır.
