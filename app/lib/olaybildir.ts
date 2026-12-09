// app/lib/olaybildir.ts
// Kayıt, giriş ve çıkış olaylarını sunucuya bildirir (data/ klasörüne kaydedilir).

export function olayBildir(
  olay: "kayit" | "giris" | "cikis",
  email: string,
  ad?: string,
  rol?: string
) {
  try {
    fetch("/api/kullanici_olay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ olay, email, ad, rol }),
      keepalive: true, // sayfa kapansa/yönlense bile isteğin gitmesi için
    })
      .then(async (r) => {
        if (!r.ok) {
          // Hata artık tarayıcı konsolunda görünür (F12 → Console)
          const j = await r.json().catch(() => null);
          console.warn(`[olayBildir] "${olay}" kaydedilemedi (${r.status}):`, j?.error ?? r.statusText);
        }
      })
      .catch((e) => console.warn(`[olayBildir] "${olay}" sunucuya ulaşamadı:`, e));
  } catch {}
}