// DOSYA YOLU: app/hesabim/page.tsx
// app/hesabim/page.tsx
"use client";

import Link from "next/link";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./hesabim.module.css";
import SertifikaModal, { sertifikaAdiBul } from "@/app/SertifikaModal";
import {
  aktifKullanici,
  adSoyadGuncelle,
  type Kullanici,
} from "../auth";
import { useTercihler, type Dil } from "../tercihler";
import {
  favorileriOku,
  favoridenCikar,
  FAVORI_OLAYI,
  type Favori,
} from "../favoriler";

/* ===================== Tipler ve sabitler ===================== */

type SatinAlinanKurs = {
  id: number | string;
  title: string;
  category: string;
  instructor: string;
  price: number;
  purchasedAt: string;
  progress?: number;
};

type ProfilKurs = {
  id?: number | string;
  title?: string;
  instructor?: string;
  progress?: number;
  updatedAt?: number;
};

type Sertifika = {
  id: string;
  title: string;
  category: string;
  instructor: string;
  unvan?: string;
  tarih: string;
  no: string;
};

type Odeme = {
  id: string;
  courseId: number | string;
  courseTitle: string;
  amount: number;
  date: string;
  status: "Başarılı" | "Bekliyor" | "İptal";
};

type SepetKurs = {
  slug?: string;
  id?: number | string;
  baslik?: string;
  title?: string;
  kategori?: string;
  category?: string;
  egitmen?: string;
  instructor?: string;
  fiyat?: string | number;
  price?: number;
};

/* ===================== Metinler (TR / EN) ===================== */

const METIN = {
  tr: {
    sekme: {
      profil: "Profilim",
      ogrenim: "Öğrenim İçeriğim",
      sertifika: "Sertifikalarım",
      sepet: "Sepetim",
      istek: "İstek Listesi",
      odeme: "Ödeme Yöntemleri",
      gecmis: "Satın Alma Geçmişi",
    },
    profilDosya: "Profil Bilgileri",
    menu: "Menü",
    menuEtiket: "Hesap menüsü",
    merhaba: "Merhaba",
    yazan: "hesabını yönet...",
    kisa: "Profilini, öğrenim sürecini ve hesap işlemlerini tek bir yerden yönet.",
    kullanici: "Kullanıcı",
    kursiyer: "Kursiyer",
    epostaYok: "E-posta bilgisi bulunamadı",
    egitmen: "Eğitmen",
    // Profil
    profilBaslik: "Profil Bilgileri",
    profilAciklama: "Hesap bilgilerini ve kişisel tercihlerini buradan görüntüleyebilirsin.",
    adSoyad: "Ad Soyad",
    eposta: "E-posta Adresi",
    unvan: "Unvan / Rol",
    yeniAdSoyad: "Yeni Ad Soyad",
    adPlaceholder: "Adınız Soyadınız",
    kaydetDegisiklik: "Değişiklikleri Kaydet",
    iptal: "İptal",
    adDuzenle: "Ad Soyad Düzenle",
    adGuncellendi: "Ad ve soyadınız başarıyla güncellendi.",
    // Fotoğraf
    fotoDegistir: "Profil fotoğrafını değiştir",
    degistir: "Değiştir",
    fotoEkle: "Fotoğraf ekle",
    kaldir: "Kaldır",
    fotoResimSec: "Lütfen bir resim dosyası seç.",
    fotoBoyut: "Resim en fazla 10 MB olabilir.",
    yukleniyor: "Yükleniyor...",
    fotoKaydedilemedi: "Fotoğraf kaydedilemedi.",
    fotoGuncellendi: "Profil fotoğrafın güncellendi.",
    fotoYuklenemedi: "Fotoğraf yüklenemedi.",
    fotoKaldirildi: "Fotoğraf kaldırıldı.",
    fotoKaldirilamadi: "Fotoğraf kaldırılamadı.",
    // Tercihler
    tercihBaslik: "Görünüm ve Dil",
    tercihAciklama: "Seçimin bu cihazda kaydedilir ve tüm sayfalarda geçerli olur.",
    tema: "Tema",
    koyu: "Koyu",
    acik: "Açık",
    dil: "Dil",
    // Öğrenim
    ogrenimAciklama: "Satın aldığın kursları ve öğrenim ilerlemelerini buradan takip edebilirsin.",
    kursYok: "Henüz bir kurs satın almadın.",
    kursYokAciklama: "Kendini geliştirmek için bir kurs seç ve öğrenmeye başla.",
    kurslariKesfet: "Kursları Keşfet",
    ilerleme: "İlerleme",
    // Sertifika
    sertifikaAciklama: "Tamamladığın kurslar için kazandığın sertifikalar burada listelenir. Görüntülemek için herhangi birine tıklayabilirsin.",
    sertifikaYok: "Henüz bir sertifikan yok.",
    sertifikaYokAciklama: "Bir kursu %100 tamamladığında sertifikan burada görünecek.",
    kurslaraGozAt: "Kurslara Göz At",
    toplamSertifika: "TOPLAM SERTİFİKA",
    tamamlamaSertifikasi: "TAMAMLAMA SERTİFİKASI",
    sertifikaNo: "Sertifika No",
    goruntule: "Görüntüle →",
    // Sepet
    sepetAciklama: "Sepetindeki kursları ve ödeme özetini görüntüle.",
    sepetBos: "Sepetin boş.",
    sepetBosAciklama: "Sepetine henüz herhangi bir kurs eklemedin.",
    kurs: "Kurs",
    toplamTutar: "TOPLAM TUTAR",
    odemeyeGec: "Güvenli Ödemeye Geç →",
    // İstek listesi
    favorilerim: "Favorilerim",
    istekAciklama: "Kurslar sayfasında kalp simgesiyle favorilediğin kurslar burada listelenir.",
    istekBos: "İstek listen boş.",
    istekBosAciklama: "Beğendiğin kursların kalp simgesine tıklayarak buraya ekleyebilirsin.",
    kursaGit: "Kursa Git",
    favoridenCikar: "Favorilerden çıkar",
    favoridenCikarEtiket: (ad: string) => `${ad} kursunu favorilerden çıkar`,
    // Ödeme yöntemleri
    odemeAciklama: "Kayıtlı ödeme yöntemlerini yönetebilir ve yeni kart ekleyebilirsin.",
    yeniKartEkle: "+ Yeni Kart Ekle",
    yeniKartBilgileri: "Yeni Kart Bilgileri",
    kartSahibi: "Kart Üzerindeki Ad Soyad",
    kartSahibiPlaceholder: "AD SOYAD",
    kartNumarasi: "Kart Numarası",
    sonKullanma: "Son Kullanma (AA/YY)",
    kaydet: "Kaydet",
    kartAdGir: "Kart üzerindeki adı girin.",
    kartNo16: "Kart numarası 16 haneli olmalıdır.",
    sktGir: "Son kullanma tarihini girin.",
    kartYok: "Kayıtlı ödeme yöntemi bulunmuyor.",
    kartYokAciklama: "Satın alma işlemlerinde hızlıca ödeme yapmak için yeni bir kart ekleyebilirsin.",
    sepeteGit: "Sepete Git",
    kayitliKart: "KAYITLI KART",
    skt: "SKT",
    sil: "Sil",
    // Geçmiş
    gecmisAciklama: "Geçmiş siparişlerini, satın aldığın kursları ve ödeme kayıtlarını buradan görüntüleyebilirsin.",
    gecmisYok: "Henüz satın alma işlemi bulunmuyor.",
    gecmisYokAciklama: "Bir kurs satın aldığında siparişlerin burada görüntülenecek.",
    kurslariIncele: "Kursları İncele",
    toplamHarcama: "TOPLAM HARCAMA",
    alinanKurs: "ALINAN KURS",
    basariliOdeme: "BAŞARILI ÖDEME",
    kursSatinAlimi: "KURS SATIN ALIMI",
    odeme: "Ödeme",
    durum: { "Başarılı": "Başarılı", "Bekliyor": "Bekliyor", "İptal": "İptal" },
  },
  en: {
    sekme: {
      profil: "My Profile",
      ogrenim: "My Learning",
      sertifika: "My Certificates",
      sepet: "My Cart",
      istek: "Wishlist",
      odeme: "Payment Methods",
      gecmis: "Purchase History",
    },
    profilDosya: "Profile Details",
    menu: "Menu",
    menuEtiket: "Account menu",
    merhaba: "Hello",
    yazan: "manage account...",
    kisa: "Manage your profile, learning progress and account in one place.",
    kullanici: "User",
    kursiyer: "Student",
    epostaYok: "No email address found",
    egitmen: "Instructor",
    profilBaslik: "Profile Details",
    profilAciklama: "View your account details and personal preferences here.",
    adSoyad: "Full Name",
    eposta: "Email Address",
    unvan: "Title / Role",
    yeniAdSoyad: "New Full Name",
    adPlaceholder: "Your full name",
    kaydetDegisiklik: "Save Changes",
    iptal: "Cancel",
    adDuzenle: "Edit Name",
    adGuncellendi: "Your name has been updated.",
    fotoDegistir: "Change profile photo",
    degistir: "Change",
    fotoEkle: "Add photo",
    kaldir: "Remove",
    fotoResimSec: "Please choose an image file.",
    fotoBoyut: "The image can be at most 10 MB.",
    yukleniyor: "Uploading...",
    fotoKaydedilemedi: "The photo could not be saved.",
    fotoGuncellendi: "Your profile photo has been updated.",
    fotoYuklenemedi: "The photo could not be uploaded.",
    fotoKaldirildi: "Photo removed.",
    fotoKaldirilamadi: "The photo could not be removed.",
    tercihBaslik: "Appearance & Language",
    tercihAciklama: "Your choice is saved on this device and applies to every page.",
    tema: "Theme",
    koyu: "Dark",
    acik: "Light",
    dil: "Language",
    ogrenimAciklama: "Track the courses you bought and your learning progress here.",
    kursYok: "You haven’t bought a course yet.",
    kursYokAciklama: "Pick a course and start learning.",
    kurslariKesfet: "Explore Courses",
    ilerleme: "Progress",
    sertifikaAciklama: "Certificates you earned for completed courses are listed here. Click any of them to view it.",
    sertifikaYok: "You don’t have a certificate yet.",
    sertifikaYokAciklama: "Your certificate will appear here when you complete a course 100%.",
    kurslaraGozAt: "Browse Courses",
    toplamSertifika: "TOTAL CERTIFICATES",
    tamamlamaSertifikasi: "CERTIFICATE OF COMPLETION",
    sertifikaNo: "Certificate No",
    goruntule: "View →",
    sepetAciklama: "See the courses in your cart and the order summary.",
    sepetBos: "Your cart is empty.",
    sepetBosAciklama: "You haven’t added any courses to your cart yet.",
    kurs: "Course",
    toplamTutar: "TOTAL",
    odemeyeGec: "Proceed to Secure Checkout →",
    favorilerim: "My Favorites",
    istekAciklama: "Courses you favorited with the heart icon on the Courses page are listed here.",
    istekBos: "Your wishlist is empty.",
    istekBosAciklama: "Add courses you like by clicking their heart icon.",
    kursaGit: "Go to Course",
    favoridenCikar: "Remove from favorites",
    favoridenCikarEtiket: (ad: string) => `Remove ${ad} from favorites`,
    odemeAciklama: "Manage your saved payment methods and add a new card.",
    yeniKartEkle: "+ Add New Card",
    yeniKartBilgileri: "New Card Details",
    kartSahibi: "Name on Card",
    kartSahibiPlaceholder: "FULL NAME",
    kartNumarasi: "Card Number",
    sonKullanma: "Expiry (MM/YY)",
    kaydet: "Save",
    kartAdGir: "Enter the name on the card.",
    kartNo16: "The card number must be 16 digits.",
    sktGir: "Enter the expiry date.",
    kartYok: "No saved payment methods.",
    kartYokAciklama: "Add a new card to pay faster when you make a purchase.",
    sepeteGit: "Go to Cart",
    kayitliKart: "SAVED CARD",
    skt: "EXP",
    sil: "Delete",
    gecmisAciklama: "View your past orders, purchased courses and payment records here.",
    gecmisYok: "No purchases yet.",
    gecmisYokAciklama: "Your orders will appear here when you buy a course.",
    kurslariIncele: "Browse Courses",
    toplamHarcama: "TOTAL SPENT",
    alinanKurs: "COURSES BOUGHT",
    basariliOdeme: "SUCCESSFUL PAYMENTS",
    kursSatinAlimi: "COURSE PURCHASE",
    odeme: "Payment",
    durum: { "Başarılı": "Successful", "Bekliyor": "Pending", "İptal": "Cancelled" },
  },
  fr: {
    sekme: {
      profil: "Mon profil",
      ogrenim: "Mon apprentissage",
      sertifika: "Mes certificats",
      sepet: "Mon panier",
      istek: "Liste de souhaits",
      odeme: "Moyens de paiement",
      gecmis: "Historique d’achats",
    },
    profilDosya: "Informations du profil",
    menu: "Menu",
    menuEtiket: "Menu du compte",
    merhaba: "Bonjour",
    yazan: "gérer le compte...",
    kisa: "Gère ton profil, ta progression et ton compte au même endroit.",
    kullanici: "Utilisateur",
    kursiyer: "Étudiant",
    epostaYok: "Aucune adresse e-mail trouvée",
    egitmen: "Formateur",
    profilBaslik: "Informations du profil",
    profilAciklama: "Consulte ici les informations de ton compte et tes préférences.",
    adSoyad: "Nom complet",
    eposta: "Adresse e-mail",
    unvan: "Titre / Rôle",
    yeniAdSoyad: "Nouveau nom complet",
    adPlaceholder: "Ton nom complet",
    kaydetDegisiklik: "Enregistrer les modifications",
    iptal: "Annuler",
    adDuzenle: "Modifier le nom",
    adGuncellendi: "Ton nom a été mis à jour.",
    fotoDegistir: "Changer la photo de profil",
    degistir: "Changer",
    fotoEkle: "Ajouter une photo",
    kaldir: "Retirer",
    fotoResimSec: "Choisis un fichier image.",
    fotoBoyut: "L’image ne doit pas dépasser 10 Mo.",
    yukleniyor: "Téléversement...",
    fotoKaydedilemedi: "Impossible d’enregistrer la photo.",
    fotoGuncellendi: "Ta photo de profil a été mise à jour.",
    fotoYuklenemedi: "Impossible de téléverser la photo.",
    fotoKaldirildi: "Photo retirée.",
    fotoKaldirilamadi: "Impossible de retirer la photo.",
    tercihBaslik: "Apparence et langue",
    tercihAciklama: "Ton choix est enregistré sur cet appareil et s’applique à toutes les pages.",
    tema: "Thème",
    koyu: "Sombre",
    acik: "Clair",
    dil: "Langue",
    ogrenimAciklama: "Suis ici les cours achetés et ta progression.",
    kursYok: "Tu n’as encore acheté aucun cours.",
    kursYokAciklama: "Choisis un cours et commence à apprendre.",
    kurslariKesfet: "Découvrir les cours",
    ilerleme: "Progression",
    sertifikaAciklama: "Les certificats obtenus pour les cours terminés sont listés ici. Clique sur l’un d’eux pour l’afficher.",
    sertifikaYok: "Tu n’as pas encore de certificat.",
    sertifikaYokAciklama: "Ton certificat apparaîtra ici quand tu auras terminé un cours à 100 %.",
    kurslaraGozAt: "Parcourir les cours",
    toplamSertifika: "CERTIFICATS AU TOTAL",
    tamamlamaSertifikasi: "CERTIFICAT D’ACHÈVEMENT",
    sertifikaNo: "N° de certificat",
    goruntule: "Voir →",
    sepetAciklama: "Consulte les cours de ton panier et le récapitulatif.",
    sepetBos: "Ton panier est vide.",
    sepetBosAciklama: "Tu n’as encore ajouté aucun cours à ton panier.",
    kurs: "Cours",
    toplamTutar: "TOTAL",
    odemeyeGec: "Passer au paiement sécurisé →",
    favorilerim: "Mes favoris",
    istekAciklama: "Les cours ajoutés en favoris avec le cœur sur la page Cours sont listés ici.",
    istekBos: "Ta liste de souhaits est vide.",
    istekBosAciklama: "Ajoute les cours qui te plaisent en cliquant sur leur cœur.",
    kursaGit: "Aller au cours",
    favoridenCikar: "Retirer des favoris",
    favoridenCikarEtiket: (ad: string) => `Retirer ${ad} des favoris`,
    odemeAciklama: "Gère tes moyens de paiement enregistrés et ajoute une nouvelle carte.",
    yeniKartEkle: "+ Ajouter une carte",
    yeniKartBilgileri: "Nouvelle carte",
    kartSahibi: "Nom sur la carte",
    kartSahibiPlaceholder: "NOM COMPLET",
    kartNumarasi: "Numéro de carte",
    sonKullanma: "Expiration (MM/AA)",
    kaydet: "Enregistrer",
    kartAdGir: "Saisis le nom figurant sur la carte.",
    kartNo16: "Le numéro de carte doit comporter 16 chiffres.",
    sktGir: "Saisis la date d’expiration.",
    kartYok: "Aucun moyen de paiement enregistré.",
    kartYokAciklama: "Ajoute une carte pour payer plus vite lors de tes achats.",
    sepeteGit: "Aller au panier",
    kayitliKart: "CARTE ENREGISTRÉE",
    skt: "EXP",
    sil: "Supprimer",
    gecmisAciklama: "Consulte ici tes commandes passées, les cours achetés et tes paiements.",
    gecmisYok: "Aucun achat pour l’instant.",
    gecmisYokAciklama: "Tes commandes apparaîtront ici quand tu achèteras un cours.",
    kurslariIncele: "Parcourir les cours",
    toplamHarcama: "TOTAL DÉPENSÉ",
    alinanKurs: "COURS ACHETÉS",
    basariliOdeme: "PAIEMENTS RÉUSSIS",
    kursSatinAlimi: "ACHAT DE COURS",
    odeme: "Paiement",
    durum: { "Başarılı": "Réussi", "Bekliyor": "En attente", "İptal": "Annulé" },
  },
} as const;

/** Bileşenlerde: const { m, dil } = useMetin(); */
function useMetin() {
  const { dil } = useTercihler();
  return { m: METIN[dil], dil };
}

function yerel(dil: Dil) {
  return dil === "en" ? "en-US" : dil === "fr" ? "fr-FR" : "tr-TR";
}

const SATIN_ALINAN_KEY = "satinAlinanKurslar";
const PROFIL_KURS_KEY = "profil:kurslar";
const ODEME_KEY = "odemeGecmisi";

/* ===================== Profil fotoğrafı ===================== */

// /profil sayfasıyla aynı anahtar: fotoğraf iki sayfada da ortak görünür
const PROFIL_ON_EK = "profil:v2:";
const ESKI_PROFIL_KEY = "profil:v2";

function profilAnahtari() {
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `${PROFIL_ON_EK}${email || "misafir"}`;
}

function profilVerisiOku(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(profilAnahtari());
    if (raw) {
      const veri = JSON.parse(raw);
      return veri && typeof veri === "object" ? veri : {};
    }

    const eski = localStorage.getItem(ESKI_PROFIL_KEY);
    if (eski) {
      const veri = JSON.parse(eski);
      const email = aktifKullanici()?.email?.trim().toLowerCase() || "";
      if (
        veri &&
        typeof veri === "object" &&
        String(veri.email ?? "").trim().toLowerCase() === email
      ) {
        return veri;
      }
    }
  } catch {
    // yoksay
  }
  return {};
}

function avatarOku(): string {
  const url = profilVerisiOku().avatarUrl;
  return typeof url === "string" ? url : "";
}

function avatarKaydet(url: string): boolean {
  try {
    const veri = profilVerisiOku();
    localStorage.setItem(
      profilAnahtari(),
      JSON.stringify({ ...veri, avatarUrl: url })
    );
    window.dispatchEvent(new Event("profil-guncellendi"));
    return true;
  } catch {
    return false;
  }
}

// Resmi ortadan kare kırpar, 256x256 JPEG'e küçültür (localStorage'a sığsın diye)
async function resmiKucult(dosya: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const okuyucu = new FileReader();
    okuyucu.onload = () => resolve(String(okuyucu.result ?? ""));
    okuyucu.onerror = () => reject(new Error("Dosya okunamadı."));
    okuyucu.readAsDataURL(dosya);
  });

  const resim = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Resim açılamadı."));
    img.src = dataUrl;
  });

  const { width, height } = resim;
  if (!width || !height) throw new Error("Geçersiz resim.");

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas oluşturulamadı.");

  const kenar = Math.min(width, height);
  ctx.drawImage(
    resim,
    (width - kenar) / 2,
    (height - kenar) / 2,
    kenar,
    kenar,
    0,
    0,
    256,
    256
  );

  return canvas.toDataURL("image/jpeg", 0.85);
}

function AvatarGorsel({
  url,
  harf,
  className,
}: {
  url: string;
  harf: string;
  className: string;
}) {
  if (url) {
    return (
      <img
        src={url}
        alt=""
        className={className}
      />
    );
  }
  return <div className={className}>{harf}</div>;
}

/* ===================== Menü ===================== */

function Ikon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      {children}
    </svg>
  );
}

const SEKMELER = [
  {
    id: "profil",
    baslik: "Profilim",
    dosya: "Profil Bilgileri",
    etiket: "ACCOUNT / PROFILE",
    ikon: (
      <Ikon>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </Ikon>
    ),
  },
  {
    id: "ogrenim",
    baslik: "Öğrenim İçeriğim",
    dosya: "Öğrenim İçeriğim",
    etiket: "LEARNING / COURSES",
    ikon: (
      <Ikon>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5Z" />
        <path d="M6 6h10M6 10h10" />
      </Ikon>
    ),
  },
  {
    id: "sertifika",
    baslik: "Sertifikalarım",
    dosya: "Sertifikalarım",
    etiket: "LEARNING / CERTIFICATES",
    ikon: (
      <Ikon>
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
      </Ikon>
    ),
  },
  {
    id: "sepet",
    baslik: "Sepetim",
    dosya: "Sepetim",
    etiket: "STORE / CART",
    ikon: (
      <Ikon>
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </Ikon>
    ),
  },
  {
    id: "istek",
    baslik: "İstek Listesi",
    dosya: "İstek Listesi",
    etiket: "STORE / WISHLIST",
    ikon: (
      <Ikon>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </Ikon>
    ),
  },
  {
    id: "odeme",
    baslik: "Ödeme Yöntemleri",
    dosya: "Ödeme Yöntemleri",
    etiket: "ACCOUNT / PAYMENT",
    ikon: (
      <Ikon>
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
      </Ikon>
    ),
  },
  {
    id: "gecmis",
    baslik: "Satın Alma Geçmişi",
    dosya: "Satın Alma Geçmişi",
    etiket: "ACCOUNT / ORDERS",
    ikon: (
      <Ikon>
        <path d="M12 8v4l3 3" />
        <circle cx="12" cy="12" r="10" />
      </Ikon>
    ),
  },
] as const;

type SekmeId = (typeof SEKMELER)[number]["id"];

/* ===================== Yardımcı fonksiyonlar ===================== */

function listeOku<T>(anahtar: string): T[] {
  try {
    const data = JSON.parse(localStorage.getItem(anahtar) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function sepetAnahtari() {
  if (typeof window === "undefined") return "kurslar:sepet:misafir";
  const email = aktifKullanici()?.email?.trim().toLowerCase();
  return `kurslar:sepet:${email || "misafir"}`;
}

function fiyatSayiyaCevir(fiyat: string | number | undefined, varsayilan = 499) {
  if (typeof fiyat === "number") return fiyat;
  if (!fiyat) return varsayilan;
  const temiz = Number(fiyat.toString().replace(/[^\d]/g, ""));
  return isNaN(temiz) ? varsayilan : temiz;
}

function paraFormatla(tutar: number, dil: Dil = "tr") {
  return `₺${Number(tutar || 0).toLocaleString(yerel(dil))}`;
}

function tarihFormatla(tarih: string, dil: Dil = "tr") {
  if (!tarih) return "-";
  const date = new Date(tarih);
  if (Number.isNaN(date.getTime())) return tarih;
  return date.toLocaleDateString(yerel(dil), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Görünecek adı belirler: kayıtlı ad varsa o, yoksa e-postanın @ öncesi, yoksa boş.
function gorunenAdiBul(kullanici: Kullanici | null): string {
  if (!kullanici) return "";
  const ad = kullanici.ad?.trim();
  if (ad && ad !== "Kullanıcı") return ad;
  if (kullanici.email) return kullanici.email.split("@")[0];
  return "";
}

// İlerleme iki yerde tutulabiliyor (satinAlinanKurslar ve profil:kurslar).
// Aynı kurs için ikisinden yüksek olanı alınır; hiç kayıt yoksa 0 kabul edilir.
function ilerlemeBul(
  kurs: { id: number | string; title: string; progress?: number },
  profilKurslari: { id?: number | string; title?: string; progress?: number }[]
): number {
  const id = String(kurs.id);
  const baslik = String(kurs.title ?? "").trim().toLowerCase();

  let enYuksek = Number(kurs.progress) || 0;

  for (const p of profilKurslari) {
    const ayniKurs =
      (p.id != null && String(p.id) === id) ||
      (!!baslik && String(p.title ?? "").trim().toLowerCase() === baslik);
    if (ayniKurs) enYuksek = Math.max(enYuksek, Number(p.progress) || 0);
  }

  return Math.min(100, Math.max(0, enYuksek));
}

function sertifikalariHazirla(
  alinan: SatinAlinanKurs[],
  profilKurslari: ProfilKurs[]
): Sertifika[] {
  const harita = new Map<string, Sertifika>();

  // 1. Doğrudan üretilmiş sertifikaları localStorage'dan tara
  if (typeof window !== "undefined") {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("kurslar:sertifika:")) {
        try {
          const veri = JSON.parse(localStorage.getItem(key) || "{}");
          const slug = key.split(":").pop() || "";
          if (veri && veri.tarih && veri.no) {
            const bulunanKurs =
              alinan.find((k) => String(k.id) === slug) ||
              profilKurslari.find((k) => String(k.id) === slug);

            const title =
              veri.baslik ||
              bulunanKurs?.title ||
              slug.replace(/-/g, " ").toUpperCase();

            harita.set(slug, {
              id: slug,
              title,
              category: "WEB DEVELOPMENT",
              instructor: veri.egitmen || bulunanKurs?.instructor || "Eğitmen",
              unvan: veri.unvan,
              tarih: veri.tarih,
              no: veri.no,
            });
          }
        } catch {
          // Hata yoksayılır
        }
      }
    }
  }

  // 2. Tamamlanan kursları yedek olarak ekle
  for (const kurs of alinan) {
    const prog = Number(kurs.progress) || 0;
    if (prog < 100) continue;
    const slug = String(kurs.id);
    if (harita.has(slug)) continue;

    harita.set(slug, {
      id: slug,
      title: kurs.title,
      category: kurs.category || "WEB DEVELOPMENT",
      instructor: kurs.instructor || "Eğitmen",
      tarih: kurs.purchasedAt || new Date().toISOString(),
      no: `SRT-${slug.toUpperCase()}`,
    });
  }

  for (const kurs of profilKurslari) {
    const prog = Number(kurs.progress) || 0;
    if (prog < 100) continue;
    const slug = String(kurs.id ?? "kurs");
    if (harita.has(slug)) continue;

    harita.set(slug, {
      id: slug,
      title: kurs.title || "Kurs",
      category: "WEB DEVELOPMENT",
      instructor: kurs.instructor || "Eğitmen",
      tarih: kurs.updatedAt
        ? new Date(kurs.updatedAt).toISOString()
        : new Date().toISOString(),
      no: `SRT-${slug.toUpperCase()}`,
    });
  }

  return Array.from(harita.values());
}

/* ===================== Ortak bileşenler ===================== */

function PencereBasi({ dosya }: { dosya: string }) {
  return (
    <div className={styles.pencereBas}>
      <span className={styles.dosyaAdi}>{dosya}</span>
    </div>
  );
}

function Kart({
  sekme,
  baslik,
  aciklama,
  sag,
  children,
}: {
  sekme: SekmeId;
  baslik: string;
  aciklama: string;
  sag?: ReactNode;
  children: ReactNode;
}) {
  const bilgi = SEKMELER.find((s) => s.id === sekme)!;
  const { m } = useMetin();
  const dosya = sekme === "profil" ? m.profilDosya : m.sekme[sekme];

  return (
    <div className={styles.kart}>
      <PencereBasi dosya={dosya} />
      <div className={styles.kartIc}>
        <div className={styles.kartUst}>
          <div>
            <span className={styles.kucukBaslik}>{bilgi.etiket}</span>
            <h2>{baslik}</h2>
            <p className={styles.aciklama}>{aciklama}</p>
          </div>
          {sag}
        </div>
        {children}
      </div>
    </div>
  );
}

function BosDurum({
  ikon,
  baslik,
  aciklama,
  href,
  buton,
}: {
  ikon: string;
  baslik: string;
  aciklama: string;
  href: string;
  buton: string;
}) {
  return (
    <div className={styles.bosDurum}>
      <div className={styles.bosIkon}>{ikon}</div>
      <h3>{baslik}</h3>
      <p>{aciklama}</p>
      <Link href={href} className={styles.buton}>
        {buton}
      </Link>
    </div>
  );
}

/* ===================== Profil fotoğrafı bölümü ===================== */

function KameraIkon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function FotoBolumu({
  avatarUrl,
  harf,
  onYukle,
  onKaldir,
  mesaj,
}: {
  avatarUrl: string;
  harf: string;
  onYukle: () => void;
  onKaldir: () => void;
  mesaj: { ok: boolean; text: string } | null;
}) {
  const { m } = useMetin();
  return (
    <div className={styles.fotoBolum}>
      <button
        type="button"
        onClick={onYukle}
        className={styles.fotoAvatar}
        aria-label={m.fotoDegistir}
        title={m.fotoDegistir}
      >
        {avatarUrl ? <img src={avatarUrl} alt="" /> : <span>{harf}</span>}
        <span className={styles.fotoKatman}>
          <KameraIkon />
        </span>
      </button>

      <div className={styles.fotoLinkler}>
        <button type="button" onClick={onYukle}>
          {avatarUrl ? m.degistir : m.fotoEkle}
        </button>
        {avatarUrl && (
          <>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={onKaldir} className={styles.fotoLinkSil}>
              {m.kaldir}
            </button>
          </>
        )}
      </div>

      {mesaj && (
        <p
          role="status"
          className={`${styles.fotoMesaj} ${mesaj.ok ? styles.fotoMesajOk : styles.fotoMesajHata}`}
        >
          {mesaj.text}
        </p>
      )}
    </div>
  );
}

/* ===================== Sekmeler ===================== */

function ProfilSekmesi({
  ad,
  email,
  harf,
  avatarUrl,
}: {
  ad: string;
  email: string;
  harf: string;
  avatarUrl: string;
}) {
  const [duzenlemeAcik, setDuzenlemeAcik] = useState(false);
  const [yeniAd, setYeniAd] = useState(ad);
  const [mesaj, setMesaj] = useState("");
  const [hata, setHata] = useState(false);
  const [fotoMesaj, setFotoMesaj] = useState<{ ok: boolean; text: string } | null>(null);
  const dosyaRef = useRef<HTMLInputElement>(null);
  const { m } = useMetin();

  async function fotoSecildi(e: ChangeEvent<HTMLInputElement>) {
    const dosya = e.target.files?.[0];
    e.target.value = ""; // aynı dosya tekrar seçilebilsin

    if (!dosya) return;

    if (!dosya.type.startsWith("image/")) {
      setFotoMesaj({ ok: false, text: m.fotoResimSec });
      return;
    }

    if (dosya.size > 10 * 1024 * 1024) {
      setFotoMesaj({ ok: false, text: m.fotoBoyut });
      return;
    }

    setFotoMesaj({ ok: true, text: m.yukleniyor });

    try {
      const kucuk = await resmiKucult(dosya);
      if (!avatarKaydet(kucuk)) {
        setFotoMesaj({ ok: false, text: m.fotoKaydedilemedi });
        return;
      }
      setFotoMesaj({ ok: true, text: m.fotoGuncellendi });
    } catch {
      setFotoMesaj({ ok: false, text: m.fotoYuklenemedi });
    }
  }

  function fotoKaldir() {
    if (avatarKaydet("")) {
      setFotoMesaj({ ok: true, text: m.fotoKaldirildi });
    } else {
      setFotoMesaj({ ok: false, text: m.fotoKaldirilamadi });
    }
  }

  useEffect(() => {
    setYeniAd(ad);
  }, [ad]);

  function kaydet(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const sonuc = adSoyadGuncelle(yeniAd);

    if (sonuc) {
      setMesaj(sonuc);
      setHata(true);
      return;
    }

    setMesaj(m.adGuncellendi);
    setHata(false);
    setDuzenlemeAcik(false);
  }

  return (
    <Kart
      sekme="profil"
      baslik={m.profilBaslik}
      aciklama={m.profilAciklama}
      sag={
        <FotoBolumu
          avatarUrl={avatarUrl}
          harf={harf}
          onYukle={() => dosyaRef.current?.click()}
          onKaldir={fotoKaldir}
          mesaj={fotoMesaj}
        />
      }
    >
      <input
        ref={dosyaRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        hidden
        onChange={fotoSecildi}
      />

      <div className={styles.formGrid}>
        <div className={styles.formGrup}>
          <label htmlFor="hesap-ad">{m.adSoyad}</label>
          <input id="hesap-ad" type="text" value={ad} readOnly />
        </div>

        <div className={styles.formGrup}>
          <label htmlFor="hesap-eposta">{m.eposta}</label>
          <input id="hesap-eposta" type="email" value={email} readOnly />
        </div>

        <div className={styles.formGrup}>
          <label htmlFor="hesap-unvan">{m.unvan}</label>
          <input id="hesap-unvan" type="text" value={m.kursiyer} readOnly />
        </div>
      </div>

      {mesaj && (
        <p
          role="status"
          style={{
            color: hata ? "var(--hata)" : "var(--basari)",
            marginTop: "16px",
          }}
        >
          {mesaj}
        </p>
      )}

      {duzenlemeAcik && (
        <form onSubmit={kaydet} style={{ marginTop: "20px" }}>
          <div className={styles.formGrup}>
            <label htmlFor="yeniAdSoyad">{m.yeniAdSoyad}</label>
            <input
              id="yeniAdSoyad"
              type="text"
              value={yeniAd}
              onChange={(e) => setYeniAd(e.target.value)}
              placeholder={m.adPlaceholder}
              autoComplete="name"
              required
              minLength={2}
            />
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              marginTop: "14px",
            }}
          >
            <button type="submit" className={styles.buton}>
              {m.kaydetDegisiklik}
            </button>

            <button
              type="button"
              className={styles.buton}
              onClick={() => {
                setYeniAd(ad);
                setMesaj("");
                setDuzenlemeAcik(false);
              }}
            >
              {m.iptal}
            </button>
          </div>
        </form>
      )}

      {!duzenlemeAcik && (
        <button
          type="button"
          className={`${styles.buton} ${styles.ustBosluk}`}
          onClick={() => {
            setYeniAd(ad);
            setMesaj("");
            setDuzenlemeAcik(true);
          }}
        >
          {m.adDuzenle}
        </button>
      )}
    </Kart>
  );
}

function OgrenimSekmesi({ kurslar }: { kurslar: SatinAlinanKurs[] }) {
  const { m } = useMetin();
  return (
    <Kart
      sekme="ogrenim"
      baslik={m.sekme.ogrenim}
      aciklama={m.ogrenimAciklama}
    >
      {kurslar.length === 0 ? (
        <BosDurum
          ikon="</>"
          baslik={m.kursYok}
          aciklama={m.kursYokAciklama}
          href="/kurslar"
          buton={m.kurslariKesfet}
        />
      ) : (
        <div className={styles.liste}>
          {kurslar.map((kurs) => {
            const ilerleme = Math.min(100, Math.max(0, Number(kurs.progress || 0)));

            return (
              <div key={kurs.id} className={styles.kursOgrenim}>
                <div className={styles.kursIkon}>{"</>"}</div>
                <div className={styles.kursBilgi}>
                  <span className={styles.etiket}>{kurs.category}</span>
                  <h3>{kurs.title}</h3>
                  <p>{m.egitmen}: {kurs.instructor}</p>
                  <div className={styles.ilerlemeBaslik}>
                    <span>{m.ilerleme}</span>
                    <strong>%{ilerleme}</strong>
                  </div>
                  <div className={styles.ilerlemeCubugu}>
                    <span style={{ width: `${ilerleme}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Kart>
  );
}

function SertifikaSekmesi({
  sertifikalar,
  kullaniciAdi,
}: {
  sertifikalar: Sertifika[];
  kullaniciAdi: string;
}) {
  const [secilenSertifika, setSecilenSertifika] = useState<Sertifika | null>(null);
  const { m, dil } = useMetin();

  return (
    <Kart
      sekme="sertifika"
      baslik={m.sekme.sertifika}
      aciklama={m.sertifikaAciklama}
    >
      {sertifikalar.length === 0 ? (
        <BosDurum
          ikon="★"
          baslik={m.sertifikaYok}
          aciklama={m.sertifikaYokAciklama}
          href="/kurslar"
          buton={m.kurslaraGozAt}
        />
      ) : (
        <>
          <div className={styles.istatistikler}>
            <div className={styles.istatistik}>
              <span>{m.toplamSertifika}</span>
              <strong>{sertifikalar.length}</strong>
            </div>
          </div>

          <div className={styles.liste}>
            {sertifikalar.map((sertifika) => (
              <div
                key={sertifika.id}
                className={styles.satir}
                onClick={() => setSecilenSertifika(sertifika)}
                style={{ cursor: "pointer" }}
              >
                <div>
                  <span className={styles.etiket}>
                    {(sertifika.category || m.tamamlamaSertifikasi).toUpperCase()}
                  </span>
                  <h4>{sertifika.title}</h4>
                  <span className={styles.alt}>{m.sertifikaNo}: {sertifika.no}</span>
                </div>

                <div
                  className={styles.satirSag}
                  style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}
                >
                  <span className={styles.alt}>{tarihFormatla(sertifika.tarih, dil)}</span>
                  <span style={{ color: "var(--mavi)", fontSize: "0.85rem", fontWeight: 600 }}>
                    {m.goruntule}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <SertifikaModal
            acik={!!secilenSertifika}
            onKapat={() => setSecilenSertifika(null)}
            ad={kullaniciAdi || m.kursiyer}
            kursBaslik={secilenSertifika?.title ?? ""}
            tarih={secilenSertifika?.tarih ?? ""}
            no={secilenSertifika?.no ?? ""}
            egitmen={secilenSertifika?.instructor ?? ""}
            unvan={secilenSertifika?.unvan ?? ""}
          />
        </>
      )}
    </Kart>
  );
}

function SepetSekmesi() {
  const [sepetKurslari, setSepetKurslari] = useState<SepetKurs[]>([]);

  useEffect(() => {
    function sepetiYukle() {
      try {
        const veri = localStorage.getItem(sepetAnahtari());
        if (veri) {
          const parsed = JSON.parse(veri);
          if (Array.isArray(parsed)) {
            setSepetKurslari(parsed);
            return;
          }
        }
        setSepetKurslari([]);
      } catch {
        setSepetKurslari([]);
      }
    }

    sepetiYukle();

    window.addEventListener("sepet-degisti", sepetiYukle);
    window.addEventListener("storage", sepetiYukle);

    return () => {
      window.removeEventListener("sepet-degisti", sepetiYukle);
      window.removeEventListener("storage", sepetiYukle);
    };
  }, []);

  const { m, dil } = useMetin();

  const toplamTutar = sepetKurslari.reduce((toplam, kurs) => {
    return toplam + fiyatSayiyaCevir(kurs.price || kurs.fiyat);
  }, 0);

  return (
    <Kart
      sekme="sepet"
      baslik={m.sekme.sepet}
      aciklama={m.sepetAciklama}
    >
      {sepetKurslari.length === 0 ? (
        <BosDurum
          ikon="🛒"
          baslik={m.sepetBos}
          aciklama={m.sepetBosAciklama}
          href="/kurslar"
          buton={m.kurslariKesfet}
        />
      ) : (
        <>
          <div className={styles.liste}>
            {sepetKurslari.map((kurs, index) => {
              const baslik = kurs.baslik || kurs.title || m.kurs;
              const kategori = kurs.kategori || kurs.category || "WEB DEVELOPMENT";
              const egitmen = kurs.egitmen || kurs.instructor || m.egitmen;
              const fiyat = fiyatSayiyaCevir(kurs.price || kurs.fiyat);

              return (
                <div key={kurs.slug || kurs.id || index} className={styles.satir}>
                  <div>
                    <span className={styles.etiket}>{kategori.toUpperCase()}</span>
                    <h4>{baslik}</h4>
                    <span className={styles.alt}>{m.egitmen}: {egitmen}</span>
                  </div>
                  <strong className={styles.fiyat}>{paraFormatla(fiyat, dil)}</strong>
                </div>
              );
            })}
          </div>

          <div className={styles.sepetToplam}>
            <div>
              <span>{m.toplamTutar}</span>
              <strong>{paraFormatla(toplamTutar, dil)}</strong>
            </div>

            <Link href="/sepet" className={styles.buton}>
              {m.odemeyeGec}
            </Link>
          </div>
        </>
      )}
    </Kart>
  );
}

function IstekSekmesi() {
  const [liste, setListe] = useState<Favori[]>([]);
  const { m } = useMetin();

  useEffect(() => {
    function yenile() {
      setListe([...favorileriOku()].sort((a, b) => b.eklenme - a.eklenme));
    }

    yenile();

    window.addEventListener(FAVORI_OLAYI, yenile);
    window.addEventListener("auth-degisti", yenile);
    window.addEventListener("storage", yenile);

    return () => {
      window.removeEventListener(FAVORI_OLAYI, yenile);
      window.removeEventListener("auth-degisti", yenile);
      window.removeEventListener("storage", yenile);
    };
  }, []);

  return (
    <Kart
      sekme="istek"
      baslik={m.favorilerim}
      aciklama={m.istekAciklama}
    >
      {liste.length === 0 ? (
        <BosDurum
          ikon="♥"
          baslik={m.istekBos}
          aciklama={m.istekBosAciklama}
          href="/kurslar"
          buton={m.kurslaraGozAt}
        />
      ) : (
        <div className={styles.liste}>
          {liste.map((kurs) => (
            <div key={kurs.slug} className={styles.satir}>
              <div>
                {kurs.kategori && (
                  <span className={styles.etiket}>{kurs.kategori.toUpperCase()}</span>
                )}
                <h4>{kurs.baslik}</h4>
                {kurs.egitmen && <span className={styles.alt}>{kurs.egitmen}</span>}
              </div>

              <div className={styles.satirSag}>
                {kurs.fiyat && <strong className={styles.fiyat}>{kurs.fiyat}</strong>}
                <Link href={`/kurslar/${kurs.slug}`} className={styles.buton}>
                  {m.kursaGit}
                </Link>
                <button
                  type="button"
                  className={styles.cikarBtn}
                  onClick={() => favoridenCikar(kurs.slug)}
                  aria-label={m.favoridenCikarEtiket(kurs.baslik)}
                  title={m.favoridenCikar}
                >
                  ♥
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Kart>
  );
}

/* ===================== Ödeme Yöntemleri Sekmesi ===================== */

type KayitliKart = {
  id: string;
  kartSahibi: string;
  kartNumarasi: string;
  sonKullanma: string;
  eklenmeTarihi: string;
};

const KART_KEY = "kurslar:odemeyontemleri";

const inputStili: React.CSSProperties = {
  width: "100%",
  padding: "10px",
  background: "var(--ic)",
  border: "1px solid var(--cizgi)",
  borderRadius: "8px",
  color: "var(--baslik)",
};

const etiketStili: React.CSSProperties = {
  fontSize: "0.8rem",
  color: "var(--soluk)",
  display: "block",
  marginBottom: "4px",
};

function OdemeSekmesi() {
  const [kartlar, setKartlar] = useState<KayitliKart[]>([]);
  const [yeniSahip, setYeniSahip] = useState("");
  const [yeniNumara, setYeniNumara] = useState("");
  const [yeniSKT, setYeniSKT] = useState("");
  const [yeniCvv, setYeniCvv] = useState("");
  const [formAcik, setFormAcik] = useState(false);
  const [hata, setHata] = useState("");
  const { m } = useMetin();

  useEffect(() => {
    function kartlariYukle() {
      try {
        const kayitli = localStorage.getItem(KART_KEY);
        if (kayitli) {
          const parsed = JSON.parse(kayitli);
          if (Array.isArray(parsed)) {
            setKartlar(parsed);
            return;
          }
        }
        setKartlar([]);
      } catch {
        setKartlar([]);
      }
    }

    kartlariYukle();
    window.addEventListener("storage", kartlariYukle);
    return () => {
      window.removeEventListener("storage", kartlariYukle);
    };
  }, []);

  const kartEkle = (e: React.FormEvent) => {
    e.preventDefault();
    setHata("");

    const temizNo = yeniNumara.replace(/\D/g, "");
    if (!yeniSahip.trim()) {
      setHata(m.kartAdGir);
      return;
    }
    if (temizNo.length !== 16) {
      setHata(m.kartNo16);
      return;
    }
    if (!yeniSKT.trim()) {
      setHata(m.sktGir);
      return;
    }

    const maskelenmis = `•••• •••• •••• ${temizNo.slice(-4)}`;
    const yeniKart: KayitliKart = {
      id: Date.now().toString(),
      kartSahibi: yeniSahip.toUpperCase(),
      kartNumarasi: maskelenmis,
      sonKullanma: yeniSKT,
      eklenmeTarihi: new Date().toISOString(),
    };

    const guncel = [...kartlar, yeniKart];
    setKartlar(guncel);
    localStorage.setItem(KART_KEY, JSON.stringify(guncel));

    setYeniSahip("");
    setYeniNumara("");
    setYeniSKT("");
    setYeniCvv("");
    setFormAcik(false);
  };

  const kartSil = (id: string) => {
    const guncel = kartlar.filter((k) => k.id !== id);
    setKartlar(guncel);
    localStorage.setItem(KART_KEY, JSON.stringify(guncel));
  };

  return (
    <Kart
      sekme="odeme"
      baslik={m.sekme.odeme}
      aciklama={m.odemeAciklama}
      sag={
        !formAcik && (
          <button
            type="button"
            className={styles.buton}
            onClick={() => setFormAcik(true)}
          >
            {m.yeniKartEkle}
          </button>
        )
      }
    >
      {formAcik && (
        <form
          onSubmit={kartEkle}
          className={styles.formGrid}
          style={{
            marginBottom: "24px",
            background: "var(--ic)",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid var(--cizgi)",
          }}
        >
          <h3 style={{ fontSize: "1rem", marginBottom: "12px", color: "var(--baslik)" }}>
            {m.yeniKartBilgileri}
          </h3>
          {hata && (
            <div style={{ color: "var(--hata)", fontSize: "0.85rem", marginBottom: "12px" }}>
              ⚠ {hata}
            </div>
          )}

          <div className={styles.formGrup} style={{ marginBottom: "12px" }}>
            <label style={etiketStili}>{m.kartSahibi}</label>
            <input
              type="text"
              placeholder={m.kartSahibiPlaceholder}
              value={yeniSahip}
              onChange={(e) => setYeniSahip(e.target.value)}
              style={inputStili}
            />
          </div>

          <div className={styles.formGrup} style={{ marginBottom: "12px" }}>
            <label style={etiketStili}>{m.kartNumarasi}</label>
            <input
              type="text"
              maxLength={16}
              placeholder="0000000000000000"
              value={yeniNumara}
              onChange={(e) => setYeniNumara(e.target.value.replace(/\D/g, ""))}
              style={inputStili}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <div>
              <label style={etiketStili}>{m.sonKullanma}</label>
              <input
                type="text"
                maxLength={5}
                placeholder="12/28"
                value={yeniSKT}
                onChange={(e) => setYeniSKT(e.target.value)}
                style={inputStili}
              />
            </div>
            <div>
              <label style={etiketStili}>CVV</label>
              <input
                type="password"
                maxLength={3}
                placeholder="123"
                value={yeniCvv}
                onChange={(e) => setYeniCvv(e.target.value.replace(/\D/g, ""))}
                style={inputStili}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className={styles.buton}>
              {m.kaydet}
            </button>
            <button
              type="button"
              onClick={() => setFormAcik(false)}
              style={{
                background: "transparent",
                border: "1px solid var(--cizgi)",
                color: "var(--soluk)",
                padding: "8px 16px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              {m.iptal}
            </button>
          </div>
        </form>
      )}

      {kartlar.length === 0 && !formAcik ? (
        <BosDurum
          ikon="$"
          baslik={m.kartYok}
          aciklama={m.kartYokAciklama}
          href="/sepet"
          buton={m.sepeteGit}
        />
      ) : (
        <div className={styles.liste}>
          {kartlar.map((kart) => (
            <div
              key={kart.id}
              className={styles.satir}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ fontSize: "1.5rem" }}>💳</div>
                <div>
                  <span className={styles.etiket}>{m.kayitliKart}</span>
                  <h4 style={{ margin: "4px 0", letterSpacing: "1px" }}>{kart.kartNumarasi}</h4>
                  <span className={styles.alt}>
                    {kart.kartSahibi} — {m.skt}: {kart.sonKullanma}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => kartSil(kart.id)}
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "var(--hata)",
                  border: "none",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                }}
              >
                {m.sil}
              </button>
            </div>
          ))}
        </div>
      )}
    </Kart>
  );
}

const ODEME_DURUM = {
  Başarılı: { ikon: "✓", sinif: styles.basarili },
  Bekliyor: { ikon: "...", sinif: styles.bekliyor },
  İptal: { ikon: "×", sinif: styles.iptal },
} as const;

function GecmisSekmesi({
  odemeler,
  kursSayisi,
}: {
  odemeler: Odeme[];
  kursSayisi: number;
}) {
  const { m, dil } = useMetin();
  const basarili = odemeler.filter((o) => o.status === "Başarılı");
  const toplam = basarili.reduce((t, o) => t + Number(o.amount || 0), 0);

  return (
    <Kart
      sekme="gecmis"
      baslik={m.sekme.gecmis}
      aciklama={m.gecmisAciklama}
    >
      {odemeler.length === 0 ? (
        <BosDurum
          ikon="↗"
          baslik={m.gecmisYok}
          aciklama={m.gecmisYokAciklama}
          href="/kurslar"
          buton={m.kurslariIncele}
        />
      ) : (
        <>
          <div className={styles.istatistikler}>
            <div className={styles.istatistik}>
              <span>{m.toplamHarcama}</span>
              <strong>{paraFormatla(toplam, dil)}</strong>
            </div>

            <div className={styles.istatistik}>
              <span>{m.alinanKurs}</span>
              <strong>{kursSayisi}</strong>
            </div>

            <div className={styles.istatistik}>
              <span>{m.basariliOdeme}</span>
              <strong>{basarili.length}</strong>
            </div>
          </div>

          <div className={styles.liste}>
            {odemeler.map((odeme) => {
              const durum = ODEME_DURUM[odeme.status] ?? ODEME_DURUM["İptal"];

              return (
                <div key={odeme.id} className={styles.odemeSatiri}>
                  <div className={styles.odemeIkon}>{durum.ikon}</div>
                  <div className={styles.odemeBilgi}>
                    <span className={styles.etiket}>{m.kursSatinAlimi}</span>
                    <h3>{odeme.courseTitle}</h3>
                    <p>
                      {tarihFormatla(odeme.date, dil)} · {m.odeme} {(m.durum[odeme.status] ?? odeme.status).toLocaleLowerCase(yerel(dil))}
                    </p>
                  </div>
                  <div className={styles.odemeTutar}>
                    <strong>{paraFormatla(odeme.amount, dil)}</strong>
                    <span className={durum.sinif}>{m.durum[odeme.status] ?? odeme.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Kart>
  );
}

/* ===================== Sayfa ===================== */

// Dekoratif katmanlar tıklamaları asla engellemesin
const dekorStili: React.CSSProperties = { pointerEvents: "none" };

function HesabimIcerik() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Tek kaynak: adres çubuğundaki ?sekme= değeri
  const sekmeParam = searchParams.get("sekme");
  const aktifSekme: SekmeId =
    SEKMELER.find((s) => s.id === sekmeParam)?.id ?? "profil";

  const [kullanici, setKullanici] = useState<Kullanici | null>(null);
  const [alinanKurslar, setAlinanKurslar] = useState<SatinAlinanKurs[]>([]);
  const [sertifikalar, setSertifikalar] = useState<Sertifika[]>([]);
  const [odemeler, setOdemeler] = useState<Odeme[]>([]);
  const [avatarUrl, setAvatarUrl] = useState("");
  const { m } = useMetin();

  useEffect(() => {
    function avatarYenile() {
      setAvatarUrl(avatarOku());
    }

    avatarYenile();

    window.addEventListener("profil-guncellendi", avatarYenile);
    window.addEventListener("auth-degisti", avatarYenile);
    window.addEventListener("storage", avatarYenile);

    return () => {
      window.removeEventListener("profil-guncellendi", avatarYenile);
      window.removeEventListener("auth-degisti", avatarYenile);
      window.removeEventListener("storage", avatarYenile);
    };
  }, []);

  useEffect(() => {
    function yenile() {
      const alinan = listeOku<SatinAlinanKurs>(SATIN_ALINAN_KEY);
      const profilKurslari = listeOku<ProfilKurs>(PROFIL_KURS_KEY);

      // Her satın alınan kursun ilerlemesini iki kaynaktan birleştir
      const birlesik = alinan.map((kurs) => ({
        ...kurs,
        progress: ilerlemeBul(kurs, profilKurslari),
      }));

      setKullanici(aktifKullanici() ?? null);
      setAlinanKurslar(birlesik);
      setSertifikalar(sertifikalariHazirla(birlesik, profilKurslari));
      setOdemeler(listeOku<Odeme>(ODEME_KEY));
    }

    yenile();

    window.addEventListener("storage", yenile);
    window.addEventListener("odeme-guncellendi", yenile);
    window.addEventListener("kurslar-guncellendi", yenile);
    window.addEventListener("auth-degisti", yenile);

    return () => {
      window.removeEventListener("storage", yenile);
      window.removeEventListener("odeme-guncellendi", yenile);
      window.removeEventListener("kurslar-guncellendi", yenile);
      window.removeEventListener("auth-degisti", yenile);
    };
  }, []);

  function sekmeyeGit(id: SekmeId) {
    router.push(`/hesabim?sekme=${id}`, { scroll: false });
  }

  const ad = gorunenAdiBul(kullanici);
  const email = kullanici?.email || m.epostaYok;
  const harf = (ad || "K").charAt(0).toUpperCase();

  return (
    <main className={styles.sayfa}>
      <div className={styles.izgara} style={dekorStili} aria-hidden="true"></div>
      <span className={`${styles.isik} ${styles.isik1}`} style={dekorStili} aria-hidden="true"></span>
      <span className={`${styles.isik} ${styles.isik2}`} style={dekorStili} aria-hidden="true"></span>

      <div className={styles.icerik}>
        <section className={styles.hero}>
          <h1 className={styles.baslik}>{m.merhaba}{ad ? `, ${ad}` : ""}.</h1>
          <span key={m.yazan} className={styles.yazan}>{m.yazan}</span>
          <p className={styles.kisa}>{m.kisa}</p>
        </section>

        <div className={styles.hesapAlani}>
          <aside className={styles.solMenu}>
            <PencereBasi dosya={m.menu} />

            <div className={styles.kullaniciOzet}>
              <AvatarGorsel url={avatarUrl} harf={harf} className={styles.avatar} />
              <div className={styles.kullaniciBilgi}>
                <h3>{ad || m.kullanici}</h3>
                <span className={styles.rolEtiket}>{m.kursiyer}</span>
              </div>
            </div>

            <nav className={styles.navListe} aria-label={m.menuEtiket}>
              {SEKMELER.map((sekme) => {
                const aktif = aktifSekme === sekme.id;

                return (
                  <button
                    key={sekme.id}
                    type="button"
                    onClick={() => sekmeyeGit(sekme.id)}
                    className={`${styles.navBtn} ${aktif ? styles.aktif : ""}`}
                  >
                    <span className={styles.navIkon}>{sekme.ikon}</span>
                    <span>{m.sekme[sekme.id]}</span>
                    {aktif && <span className={styles.aktifIsaret}>›</span>}
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className={styles.sagIcerik}>
            {aktifSekme === "profil" && (
              <ProfilSekmesi ad={ad} email={email} harf={harf} avatarUrl={avatarUrl} />
            )}
            {aktifSekme === "ogrenim" && <OgrenimSekmesi kurslar={alinanKurslar} />}
            {aktifSekme === "sertifika" && (
              <SertifikaSekmesi sertifikalar={sertifikalar} kullaniciAdi={ad} />
            )}
            {aktifSekme === "sepet" && <SepetSekmesi />}
            {aktifSekme === "istek" && <IstekSekmesi />}
            {aktifSekme === "odeme" && <OdemeSekmesi />}
            {aktifSekme === "gecmis" && (
              <GecmisSekmesi odemeler={odemeler} kursSayisi={alinanKurslar.length} />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function HesabimSayfasi() {
  return (
    <Suspense fallback={null}>
      <HesabimIcerik />
    </Suspense>
  );
}