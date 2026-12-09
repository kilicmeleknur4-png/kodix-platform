// DOSYA YOLU: app/api/chat/route.ts
import { NextResponse } from 'next/server';
import { csrfKontrol, hizSiniri } from '@/app/lib/guvenlik';
import { GoogleGenAI } from '@google/genai';

// Model adları .env.local dosyasından okunur.
const MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
const YEDEK_MODEL = process.env.GEMINI_YEDEK_MODEL?.trim() || '';
const MODELLER = YEDEK_MODEL && YEDEK_MODEL !== MODEL ? [MODEL, YEDEK_MODEL] : [MODEL];

// Teknik hata ayrıntısını sohbet kutusunda görmek için .env.local'e ASISTAN_HATA_DETAY=1 yaz.
// Yazmazsan (sunum için önerilen) ziyaretçi hiçbir zaman teknik hata görmez.
const HATA_DETAY = process.env.ASISTAN_HATA_DETAY === '1';

const SYSTEM_PROMPT =
  "Sen Kodix eğitim platformunun resmi akıllı asistanısın. Sadece Kodix web sitesi, kurslar, eğitim içerikleri ve eğitmenler hakkında bilgi vereceksin. Eğer kullanıcı Kodix ile ilgisi olmayan bir şey sorarsa, bunu nazikçe reddet ve sadece Kodix hakkında yardımcı olabileceğini belirt.";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------------------------------------------------------
   Yedek cevaplar: Gemini'ye ulaşılamazsa bunlar kullanılır.
   İstediğin kadar soru-cevap ekleyebilirsin.
   --------------------------------------------------------- */
const yedekCevaplar: { kelimeler: string[]; cevap: string }[] = [
  {
    kelimeler: ['kodix nedir', 'kodix ne', 'kimsiniz', 'hakkında', 'nedir'],
    cevap:
      "Kodix, yazılım ve teknoloji öğrenmek isteyenlerle bilgisini paylaşmak isteyen eğitmenleri buluşturan bir online eğitim platformudur. Web geliştirmeden yapay zekâya, mobil uygulamadan siber güvenliğe kadar birçok alanda, uzman eğitmenlerle kendi hızında öğrenebilirsin.",
  },
  {
    kelimeler: ['kurs', 'ders', 'eğitim', 'ne öğren'],
    cevap:
      "Kodix'te Web Geliştirme, Programlama, Mobil Geliştirme, Veri Bilimi, Yapay Zeka, Siber Güvenlik, Tasarım, DevOps, Oyun ve Veritabanı alanlarında kurslar var. Tüm kurslar 12 adımda tamamlanır. Kurslar sayfasından sana uygun olanı seçebilirsin.",
  },
  {
    kelimeler: ['eğitmen', 'hoca', 'öğretmen'],
    cevap:
      "Kodix eğitmenleri sektörde çalışan, alanında deneyimli uzmanlardır. Eğitmenler sayfasından her eğitmenin uzmanlık alanını, deneyimini ve verdiği kursu inceleyebilirsin.",
  },
  {
    kelimeler: ['başla', 'yeni', 'sıfır', 'hangi kurs'],
    cevap:
      "Web geliştirmek istiyorsan HTML & CSS ile, genel programlama için Python ile, veri analizi için SQL ile başlamanı öneririz. Başlangıç seviyesindeki kurslar sıfırdan anlatılır, önceden deneyim gerekmez.",
  },
  {
    kelimeler: ['fiyat', 'ücret', 'para', 'kaç tl', 'ödeme', 'sepet', 'satın'],
    cevap:
      "Kurs fiyatlarını her kursun kartında görebilirsin. Beğendiğin kursu sepete ekleyip Sepet sayfasından güvenli şekilde ödemeyi tamamlayabilirsin.",
  },
  {
    kelimeler: ['sertifika', 'belge'],
    cevap: "Evet, bir kursu tamamladığında katılım sertifikanı alabilirsin.",
  },
  {
    kelimeler: ['süre', 'erişim', 'ne kadar'],
    cevap: "Satın aldığın kurslara süre sınırı olmadan, kendi hızında erişebilirsin.",
  },
  {
    kelimeler: ['iletişim', 'ulaş', 'mail', 'adres'],
    cevap: "Bize sitenin alt kısmındaki İletişim bağlantısından ulaşabilirsin. Kodix, Pendik / İstanbul'dadır.",
  },
];

const genelYedekCevap =
  "Kodix hakkında kurslar, eğitmenler, sertifikalar ve ödeme konularında yardımcı olabilirim. Örneğin \"Hangi kursla başlamalıyım?\" ya da \"Eğitmenler kimler?\" diye sorabilirsin.";

function yedekCevapBul(mesaj: string) {
  const kucuk = mesaj.toLocaleLowerCase('tr-TR');
  const bulunan = yedekCevaplar.find((y) => y.kelimeler.some((k) => kucuk.includes(k)));
  return bulunan ? bulunan.cevap : genelYedekCevap;
}

/* --------------------------------------------------------- */

export async function POST(req: Request) {
  // GÜVENLİK: Sadece kendi sitemizden gelen isteklere cevap ver ve her IP'yi
  // dakikada 15 mesajla sınırla (Gemini kotasının kötüye kullanılmasını önler).
  const csrf = csrfKontrol(req);
  if (csrf) return csrf;
  const sinir = hizSiniri(req, 'chat', 15, 60 * 1000);
  if (sinir) return NextResponse.json({ reply: 'Çok fazla mesaj gönderdin. Lütfen bir dakika sonra tekrar dene.' }, { status: 429 });

  let message = '';
  try {
    const body = await req.json();
    message = String(body?.message ?? '').trim().slice(0, 1000);
  } catch {
    return NextResponse.json({ reply: 'Geçersiz istek.' }, { status: 400 });
  }

  if (!message) {
    return NextResponse.json({ reply: 'Lütfen bir mesaj yaz.' }, { status: 400 });
  }

  // Hata olursa ziyaretçiye ne gösterileceği
  const hataCevabi = (teknik: string) =>
    NextResponse.json({
      reply: HATA_DETAY ? `[Geliştirici] ${teknik}` : yedekCevapBul(message),
    });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error('GEMINI_API_KEY bulunamadı (.env.local dosyasını ve sunucuyu kontrol et).');
    return hataCevabi('GEMINI_API_KEY bulunamadı. .env.local dosyasını kontrol edip sunucuyu yeniden başlat.');
  }

  const ai = new GoogleGenAI({ apiKey });
  let sonHata = '';

  // Her model için: geçici hatalarda 3 kez dener (1 sn, 2 sn bekleyerek).
  // Ana model yanıt vermezse, tanımlıysa yedek modele geçer.
  for (const model of MODELLER) {
    for (let deneme = 1; deneme <= 3; deneme++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: message,
          config: { systemInstruction: SYSTEM_PROMPT },
        });

        const metin = response.text?.trim();
        return NextResponse.json({ reply: metin || yedekCevapBul(message) });
      } catch (error: any) {
        const status = error?.status ?? error?.code;
        const sebep = error?.cause
          ? ` | sebep: ${error.cause.code ?? ''} ${error.cause.message ?? String(error.cause)}`.trim()
          : '';
        const detay = (error?.message || String(error)) + sebep;
        console.error(`Gemini hatası (deneme ${deneme}, model: ${model}):`, status, detay);
        sonHata = `Gemini hatası (model: ${model}, kod: ${status ?? '-'}): ${detay}`;

        // 503/500/429 veya kodsuz bağlantı hataları geçici sayılır
        const gecici = status === 503 || status === 500 || status === 429 || status === undefined;

        if (gecici && deneme < 3) {
          await sleep(1000 * 2 ** (deneme - 1));
          continue;
        }
        break; // bu modelle olmadı → varsa yedek modele geç
      }
    }
  }

  // Hiçbir model yanıt vermedi → yedek cevap
  return hataCevabi(sonHata);
}