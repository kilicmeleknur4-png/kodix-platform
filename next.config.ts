import type { NextConfig } from "next";

// GÜVENLİK BAŞLIKLARI (Hafta 2, 5, 9, 12)
// Her yanıta eklenir. Hataları DÜZELTMEZLER ama bir hata olursa zararını sınırlarlar.
const gelistirme = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'", // belirtilmeyen her şey yalnızca kendi sitemizden
  // Next.js sayfa geçişleri ve tema betiği satır içi script kullanır.
  // Geliştirme modunda hızlı yenileme için 'unsafe-eval' gerekir; yayında kapalıdır.
  `script-src 'self' 'unsafe-inline'${gelistirme ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", // data: → eski kayıtlı avatarlar ve küçültme önizlemesi
  "font-src 'self' data:",
  "connect-src 'self'", // fetch yalnızca kendi API'mize
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com", // ders videoları
  "object-src 'none'", // Flash/eklenti yok
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'", // site başka bir sitenin iframe'ine konamaz (clickjacking)
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false, // "X-Powered-By: Next.js" başlığıyla sürüm bilgisi verme (Hafta 3 - bilgi toplama)
  productionBrowserSourceMaps: false, // yayında kaynak haritası yayımlama (Hafta 12)
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
