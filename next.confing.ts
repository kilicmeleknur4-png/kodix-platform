// DOSYA YOLU: next.config.ts
// next.config.ts  (projenin ANA klasöründe, package.json'un yanında durur)
// GÜVENLİK BAŞLIKLARI (Hafta 2, 3 ve 5)
// Her sayfa yanıtına aşağıdaki HTTP başlıkları eklenir. Tarayıcı Geliştirici
// Araçları → Network → bir isteğe tıkla → "Response Headers" bölümünden görülebilir.
import type { NextConfig } from "next";

const gelistirme = process.env.NODE_ENV !== "production";

// Content-Security-Policy (CSP): Sayfanın hangi kaynaklardan betik, stil, görsel
// yükleyebileceğini belirler. XSS ile sayfaya kod sokulsa bile başka bir
// siteden betik yükleyemez ve verileri başka bir adrese gönderemez.
//  - 'unsafe-inline': Next.js'in ve tema betiğinin satır içi kodları için gerekli.
//  - 'unsafe-eval'  : yalnızca geliştirme modunda (hızlı yenileme için) açık.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${gelistirme ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self'${gelistirme ? " ws: wss:" : ""}`,
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const guvenlikBasliklari = [
  { key: "Content-Security-Policy", value: CSP },
  // Sitenin başka bir sitede <iframe> içinde açılmasını engeller (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Tarayıcının dosya türünü tahmin etmesini engeller (MIME sniffing).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Başka siteye geçerken adres satırındaki ayrıntılar sızmasın.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Sitenin gereksiz tarayıcı izinlerini kapatır.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // HTTPS zorunluluğu (yalnızca canlı ortamda anlamlıdır).
  ...(gelistirme ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  // "X-Powered-By: Next.js" başlığını kaldırır: saldırgana kullanılan
  // teknolojiyi ve sürümünü söylemeyiz (Hafta 3: bilgi sızıntısı).
  poweredByHeader: false,

  async headers() {
    return [{ source: "/:path*", headers: guvenlikBasliklari }];
  },
};

export default nextConfig;