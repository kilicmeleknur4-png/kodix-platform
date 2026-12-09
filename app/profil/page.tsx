// app/profil/page.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import styles from "./profil.module.css";
import { aktifKullanici, cikisYap } from "../auth";
import { fotoOnKontrol, fotoSil, fotoYukle, IZINLI_FOTO_TURLERI } from "@/app/lib/profilFoto";

const PROFILE_PREFIX = "profil:v2:";
const LEGACY_KEY = "profil:v2";
const KURS_KEY = "profil:kurslar";
const SATIN_ALINAN_KEY = "satinAlinanKurslar";

const TABS = ["overview", "information", "learning", "certificates"] as const;

type Tab = (typeof TABS)[number];

type Kurs = {
  id: string;
  title: string;
  progress: number;
  updatedAt: number;
};

type SatinAlinanKurs = {
  id: number | string;
  title: string;
  category: string;
  instructor: string;
  price: number;
  purchasedAt: string;
  progress?: number;
};

type Sertifika = {
  id: string;
  title: string;
  category: string;
  instructor: string;
  tarih: string;
  no: string;
};

type Profile = {
  name: string;
  username: string;
  email: string;
  role: string;
  bio: string;
  phone: string;
  birthDate: string;
  city: string;
  avatarUrl: string;
  linkedin: string;
  github: string;
  website: string;
  interests: string[];
  learningGoal: string;
};

type Message = {
  ok: boolean;
  text: string;
} | null;

type Badge = {
  name: string;
  earned: boolean;
};

const EMPTY_PROFILE: Profile = {
  name: "",
  username: "",
  email: "",
  role: "Kursiyer",
  bio: "",
  phone: "",
  birthDate: "",
  city: "",
  avatarUrl: "",
  linkedin: "",
  github: "",
  website: "",
  interests: [],
  learningGoal: "",
};

function getProfileKey() {
  const user = aktifKullanici();
  const email = user?.email?.trim().toLowerCase();

  return `${PROFILE_PREFIX}${email || "misafir"}`;
}

function getCourses(): Kurs[] {
  try {
    const raw = localStorage.getItem(KURS_KEY);
    if (!raw) return [];

    const data = JSON.parse(raw);

    if (!Array.isArray(data)) return [];

    return data.map((item) => ({
      id: String(item?.id ?? ""),
      title: String(item?.title ?? "Kurs"),
      progress: Math.max(0, Math.min(100, Number(item?.progress ?? 0))),
      updatedAt: Number(item?.updatedAt ?? Date.now()),
    }));
  } catch {
    return [];
  }
}

function getAuthInfo() {
  const user = aktifKullanici();

  return {
    name: user?.ad ?? "",
    email: user?.email ?? "",
  };
}

function loadProfile(): Profile {
  const auth = getAuthInfo();
  const key = getProfileKey();

  let saved: Partial<Profile> = {};

  try {
    const raw = localStorage.getItem(key);

    if (raw) {
      const data = JSON.parse(raw);

      if (data && typeof data === "object") {
        saved = data;
      }
    } else {
      const oldRaw = localStorage.getItem(LEGACY_KEY);

      if (oldRaw) {
        const oldData = JSON.parse(oldRaw);

        if (
          oldData &&
          typeof oldData === "object" &&
          String(oldData.email ?? "").trim().toLowerCase() ===
            auth.email.trim().toLowerCase()
        ) {
          saved = oldData;
        }
      }
    }
  } catch {
    saved = {};
  }

  const interests = Array.isArray(saved.interests)
    ? saved.interests
        .map((item) => String(item).trim())
        .filter(Boolean)
        .slice(0, 10)
    : [];

  return {
    name: auth.name || String(saved.name ?? ""),
    username: String(saved.username ?? ""),
    email: auth.email || String(saved.email ?? ""),
    role: "Kursiyer",
    bio: String(saved.bio ?? ""),
    phone: String(saved.phone ?? ""),
    birthDate: String(saved.birthDate ?? ""),
    city: String(saved.city ?? ""),
    avatarUrl: String(saved.avatarUrl ?? ""),
    linkedin: String(saved.linkedin ?? ""),
    github: String(saved.github ?? ""),
    website: String(saved.website ?? ""),
    interests,
    learningGoal: String(saved.learningGoal ?? ""),
  };
}

function cleanUrl(value: string): string | null {
  const text = value.trim();

  if (!text) return "";

  const address = /^https?:\/\//i.test(text) ? text : `https://${text}`;

  try {
    const url = new URL(address);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

// Kullanıcının yazdığı adresi bağlantıya (href) koymadan önce denetler (Hafta 12).
// React, JSX içindeki METNİ kendiliğinden kodlar ama href'e konan değeri denetlemez:
// <a href="javascript:alert(1)"> tıklanınca kod çalıştırır. Kara liste aşılabildiği için
// BEYAZ LİSTE kullanılır ve adres URL nesnesiyle ayrıştırılır.
const IZINLI_SEMALAR = ["http:", "https:"];

function guvenliAdres(adres: unknown): string | null {
  if (typeof adres !== "string" || !adres.trim()) return null;
  try {
    const u = new URL(adres.trim());
    return IZINLI_SEMALAR.includes(u.protocol) ? u.href : null;
  } catch {
    return null; // ayrıştırılamayan adres
  }
}

function getBadges(courses: Kurs[]): Badge[] {
  const completed = courses.filter((course) => course.progress === 100).length;

  return [
    { name: "İlk adım", earned: courses.length >= 1 },
    { name: "İlk kursu bitir", earned: completed >= 1 },
    { name: "3 kursa başla", earned: courses.length >= 3 },
    { name: "5 kurs bitir", earned: completed >= 5 },
  ];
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
  profilKurslari: Kurs[]
): Sertifika[] {
  const harita = new Map<string, Sertifika>();

  for (const kurs of alinan) {
    // Sadece gerçekten %100 tamamlanan kurslar sertifika alır
    const prog = ilerlemeBul(kurs, profilKurslari);
    if (prog < 100) continue;
    
    const anahtar = String(kurs.title).trim().toLowerCase();
    harita.set(anahtar, {
      id: String(kurs.id),
      title: kurs.title,
      category: kurs.category || "WEB DEVELOPMENT",
      instructor: kurs.instructor || "Eğitmen",
      tarih: kurs.purchasedAt || new Date().toISOString(),
      no: `SRT-${String(kurs.id).toUpperCase()}`,
    });
  }

  for (const kurs of profilKurslari) {
    const prog = Number(kurs.progress) || 0;
    if (prog < 100) continue;

    const baslik = String(kurs.title ?? "Kurs");
    const anahtar = baslik.trim().toLowerCase();
    if (harita.has(anahtar)) continue;
    
    const id = String(kurs.id ?? anahtar);
    harita.set(anahtar, {
      id,
      title: baslik,
      category: "WEB DEVELOPMENT",
      instructor: "Eğitmen",
      tarih: kurs.updatedAt ? new Date(kurs.updatedAt).toISOString() : new Date().toISOString(),
      no: `SRT-${id.toUpperCase()}`,
    });
  }

  return Array.from(harita.values());
}

function tarihFormatla(tarih: string) {
  if (!tarih) return "-";
  const date = new Date(tarih);
  if (Number.isNaN(date.getTime())) return tarih;
  return date.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

async function resizeImage(file: File): Promise<string> {
  let source: CanvasImageSource;
  let width = 0;
  let height = 0;

  try {
    const bitmap = await createImageBitmap(file);

    source = bitmap;
    width = bitmap.width;
    height = bitmap.height;
  } catch {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve(String(reader.result ?? ""));
      };

      reader.onerror = () => {
        reject(new Error("Dosya okunamadı."));
      };

      reader.readAsDataURL(file);
    });

    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Resim açılamadı."));

      img.src = dataUrl;
    });

    source = image;
    width = image.width;
    height = image.height;
  }

  if (!width || !height) {
    throw new Error("Geçersiz resim.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas oluşturulamadı.");
  }

  const size = Math.min(width, height);

  context.drawImage(
    source,
    (width - size) / 2,
    (height - size) / 2,
    size,
    size,
    0,
    0,
    256,
    256
  );

  return canvas.toDataURL("image/jpeg", 0.85);
}

function WindowBox({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const t = useCeviri();
  return (
    <section className={styles.window}>
      <div className={styles.windowHeader}>
        <span className={styles.fileName}>{t(title)}</span>
      </div>

      <div className={styles.windowBody}>{t(children)}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const t = useCeviri();
  return (
    <label className={styles.field}>
      <span className={styles.label}>{t(label)}</span>
      {t(children)}
    </label>
  );
}

function Avatar({
  profile,
  small = false,
}: {
  profile: Profile;
  small?: boolean;
}) {
  const t = useCeviri();
  const letter = (profile.name || profile.username || profile.email || "U")
    .charAt(0)
    .toUpperCase();

  if (profile.avatarUrl) {
    return (
      <img
        src={profile.avatarUrl}
        alt={t("Profil")}
        className={small ? styles.avatarSmall : styles.avatar}
      />
    );
  }

  return (
    <div
      className={
        small ? styles.avatarPlaceholderSmall : styles.avatarPlaceholder
      }
    >
      {t(letter)}
    </div>
  );
}

function Stat({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color?: "green" | "purple";
}) {
  const t = useCeviri();
  return (
    <div className={styles.stat}>
      <strong className={color ? styles[color] : undefined}>{t(value)}</strong>
      <span>{t(label)}</span>
    </div>
  );
}

function ProgressChart({
  completed,
  inProgress,
}: {
  completed: number;
  inProgress: number;
}) {
  const t = useCeviri();
  const total = completed + inProgress;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  const segments = [
    { value: completed, color: "#10b981", label: "Tamamlandı" },
    { value: inProgress, color: "#0ea5e9", label: "Devam ediyor" },
  ];

  return (
    <div className={styles.chart}>
      <svg viewBox="0 0 160 160" className={styles.chartSvg}>
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          strokeWidth="20"
          className={styles.chartTrack}
        />

        {total > 0 &&
          segments.map((segment) => {
            const length = (segment.value / total) * circumference;

            const element = (
              <circle
                key={segment.label}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="20"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
              />
            );

            offset += length;

            return element;
          })}
      </svg>

      <ul className={styles.legend}>
        {segments.map((segment) => (
          <li key={segment.label}>
            <span
              className={styles.legendDot}
              style={{ background: segment.color }}
            />
            {t(segment.label)}: <strong>{t(segment.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

const text = {
  area: "Senin alanın.",
  hello: "Merhaba",
  description:
    "İlerlemeni takip et, bilgilerini güncelle, rozetlerini topla.",

  overview: "Genel bakış",
  information: "Bilgilerim",
  learning: "Öğrenim",
  certificates: "Sertifikalarım",
  editProfile: "Profili düzenle",
  logout: "Çıkış yap",

  continuing: "Devam eden",
  completed: "Tamamlanan",
  badge: "Rozet",

  noCourses: "Henüz başladığın bir kurs yok.",

  uploadPhoto: "Fotoğraf yükle",
  remove: "Kaldır",

  fullName: "Ad soyad",
  username: "Kullanıcı adı",
  email: "E-posta",
  phone: "Telefon",
  birthDate: "Doğum tarihi",
  city: "Şehir",
  about: "Hakkımda",
  website: "Web sitesi",

  learningGoal: "Öğrenme hedefin",
  interests: "İlgi alanların (en fazla 10)",
  add: "Ekle",

  completedCourses: "Tamamlanan kurslar",
  noCompletedCourses: "Henüz tamamladığın bir kurs yok.",

  save: "Değişiklikleri kaydet",
  cancel: "Vazgeç",

  user: "Kullanıcı",
};

const tabLabels: Record<Tab, string> = {
  overview: text.overview,
  information: text.information,
  learning: text.learning,
  certificates: text.certificates,
};

const tabTitles: Record<Tab, string> = {
  overview: "Profil Özeti",
  information: "Bilgilerimi Düzenle",
  learning: "Öğrenim Detayları",
  certificates: "Sertifikalarım",
};

export default function ProfilPage() {
  const t = useCeviri();
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [draft, setDraft] = useState<Profile>(EMPTY_PROFILE);
  const [courses, setCourses] = useState<Kurs[]>([]);
  const [alinanKurslar, setAlinanKurslar] = useState<SatinAlinanKurs[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [message, setMessage] = useState<Message>(null);
  const [photoMessage, setPhotoMessage] = useState<Message>(null);
  const [interestText, setInterestText] = useState("");
  const [secilenSertifika, setSecilenSertifika] = useState<Sertifika | null>(null);
  const [avatarHover, setAvatarHover] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function refresh() {
      const loaded = loadProfile();

      setProfile(loaded);
      setDraft(loaded);
      setReady(true);
    }

    refresh();

    window.addEventListener("auth-degisti", refresh);
    window.addEventListener("profil-guncellendi", refresh);

    return () => {
      window.removeEventListener("auth-degisti", refresh);
      window.removeEventListener("profil-guncellendi", refresh);
    };
  }, []);

  useEffect(() => {
    function refreshCourses() {
      setCourses(getCourses());
      try {
        const alinan = JSON.parse(localStorage.getItem(SATIN_ALINAN_KEY) || "[]");
        setAlinanKurslar(Array.isArray(alinan) ? alinan : []);
      } catch {
        setAlinanKurslar([]);
      }
    }

    refreshCourses();

    window.addEventListener("kurslar-guncellendi", refreshCourses);
    window.addEventListener("storage", refreshCourses);

    return () => {
      window.removeEventListener("kurslar-guncellendi", refreshCourses);
      window.removeEventListener("storage", refreshCourses);
    };
  }, []);

  if (!ready) {
    return <div className={styles.loading}>{t("Yükleniyor...")}</div>;
  }

  const completed = courses.filter((course) => course.progress === 100).length;

  const inProgress = courses.filter(
    (course) => course.progress > 0 && course.progress < 100
  ).length;

  const badges = getBadges(courses);
  const sertifikalar = sertifikalariHazirla(alinanKurslar, courses);

  function setField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  }

  const dirty = JSON.stringify(profile) !== JSON.stringify(draft);

  function save() {
    const username = draft.username.trim().toLowerCase();

    if (username && !/^[a-z0-9_]{3,20}$/.test(username)) {
      setMessage({ ok: false, text: "Kullanıcı adı 3-20 karakter olmalı." });
      return;
    }

    if (draft.email && !/^\S+@\S+\.\S+$/.test(draft.email.trim())) {
      setMessage({ ok: false, text: "Geçerli bir e-posta gir." });
      return;
    }

    if (draft.phone && !/^[+\d\s()-]{7,20}$/.test(draft.phone)) {
      setMessage({ ok: false, text: "Telefon numarası geçerli değil." });
      return;
    }

    const linkedin = cleanUrl(draft.linkedin);
    const github = cleanUrl(draft.github);
    const website = cleanUrl(draft.website);

    if (linkedin === null || github === null || website === null) {
      setMessage({ ok: false, text: "Bağlantılardan biri geçerli değil." });
      return;
    }

    const active = aktifKullanici();

    const nextProfile: Profile = {
      ...draft,
      name: active?.ad || draft.name,
      email: active?.email || draft.email,
      username,
      role: "Kursiyer",
      linkedin,
      github,
      website,
      interests: draft.interests
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 10),
    };

    try {
      localStorage.setItem(getProfileKey(), JSON.stringify(nextProfile));
    } catch {
      setMessage({ ok: false, text: "Profil kaydedilemedi." });
      return;
    }

    setProfile(nextProfile);
    setDraft(nextProfile);

    window.dispatchEvent(new Event("profil-guncellendi"));

    setMessage({ ok: true, text: "Değişiklikler kaydedildi." });

    window.setTimeout(() => setMessage(null), 3000);
  }

  async function logout() {
    try {
      await cikisYap();
    } catch {
      localStorage.removeItem("aktifKullanici");
      localStorage.removeItem("girisYapti");

      window.dispatchEvent(new Event("auth-degisti"));
    }

    window.location.href = "/";
  }

  // Fotoğraf artık SUNUCUYA yüklenir (app/api/profil/foto). Burada yalnızca
  // sunucunun döndürdüğü adres sayfa durumuna yazılır.
  function applyPhoto(url: string, text: string) {
    setProfile((current) => ({ ...current, avatarUrl: url }));
    setDraft((current) => ({ ...current, avatarUrl: url }));
    setPhotoMessage({ ok: true, text });
    window.setTimeout(() => setPhotoMessage(null), 3000);
  }

  async function removePhoto() {
    const sonuc = await fotoSil();
    if (!sonuc.ok) {
      setPhotoMessage({ ok: false, text: sonuc.hata });
      return;
    }
    applyPhoto("", "Fotoğraf kaldırıldı.");
  }

  async function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    // Tarayıcıdaki ön kontrol yalnızca kolaylık içindir; asıl denetim sunucuda (Hafta 9).
    const onHata = fotoOnKontrol(file);
    if (onHata) {
      setPhotoMessage({ ok: false, text: onHata });
      return;
    }

    setPhotoMessage({ ok: true, text: "Yükleniyor..." });

    try {
      const sonuc = await fotoYukle(await resizeImage(file));
      if (!sonuc.ok) {
        setPhotoMessage({ ok: false, text: sonuc.hata });
        return;
      }
      applyPhoto(sonuc.url, "Fotoğraf kaydedildi.");
    } catch {
      setPhotoMessage({ ok: false, text: "Fotoğraf yüklenemedi." });
    }
  }

  function addInterest() {
    const value = interestText.trim();

    if (
      !value ||
      draft.interests.includes(value) ||
      draft.interests.length >= 10
    ) {
      setInterestText("");
      return;
    }

    setField("interests", [...draft.interests, value]);
    setInterestText("");
  }

  const links = [
    { label: "LinkedIn", url: guvenliAdres(profile.linkedin) },
    { label: "GitHub", url: guvenliAdres(profile.github) },
    { label: text.website, url: guvenliAdres(profile.website) },
  ].filter(
    (item): item is { label: string; url: string } => Boolean(item.url)
  );

  const displayName = profile.name || profile.username || text.user;

  return (
    <main className={styles.page}>
      <div className={styles.grid} />
      <span className={`${styles.glow} ${styles.glowOne}`} />
      <span className={`${styles.glow} ${styles.glowTwo}`} />

      <div className={styles.content}>
        <section className={styles.hero}>
          <p className={styles.heroSmall}>{t(text.area)}</p>

          <h1 className={styles.title}>
            {t(text.hello)}, {t(displayName)}.
          </h1>

          <p className={styles.description}>{t(text.description)}</p>
        </section>

        <div className={styles.layout}>
          <aside>
            <WindowBox title={t("Profil Bilgileri")}>
              <div className={styles.profileCard}>
                <input
                  ref={fileRef}
                  type="file"
                  accept={IZINLI_FOTO_TURLERI}
                  hidden
                  onChange={handlePhotoChange}
                />

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  title={t(text.uploadPhoto)}
                  aria-label={t(text.uploadPhoto)}
                  onMouseEnter={() => setAvatarHover(true)}
                  onMouseLeave={() => setAvatarHover(false)}
                  style={{
                    position: "relative",
                    padding: 0,
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    borderRadius: "50%",
                    display: "inline-flex",
                    margin: "0 auto",
                  }}
                >
                  <Avatar profile={profile} />

                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "50%",
                      background: "rgba(0, 0, 0, 0.55)",
                      color: "var(--tm-white-0f172a)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      opacity: avatarHover ? 1 : 0,
                      transition: "opacity 0.2s",
                      pointerEvents: "none",
                    }}
                  >
                    <span style={{ fontSize: "1.3rem" }}>📷</span>
                    {t(profile.avatarUrl ? "Değiştir" : "Fotoğraf ekle")}
                  </span>

                  <span
                    style={{
                      position: "absolute",
                      right: 4,
                      bottom: 4,
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "#3b82f6",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.85rem",
                      border: "2px solid var(--tm-12121c-e2e8f0)",
                      pointerEvents: "none",
                    }}
                  >
                    +
                  </span>
                </button>

                {profile.avatarUrl && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className={styles.textButton}
                  >
                    {t(text.remove)}
                  </button>
                )}

                {photoMessage && (
                  <span
                    className={`${styles.message} ${
                      photoMessage.ok ? styles.success : styles.error
                    }`}
                  >
                    {t(photoMessage.text)}
                  </span>
                )}

                <h2 className={styles.name}>{t(displayName)}</h2>

                {profile.username && (
                  <p className={styles.meta}>@{t(profile.username)}</p>
                )}

                {profile.email && (
                  <p className={styles.meta}>{t(profile.email)}</p>
                )}

                {profile.city && <p className={styles.meta}>{t(profile.city)}</p>}

                <span className={styles.role}>{t("Kursiyer")}</span>

                {profile.bio && <p className={styles.bio}>{t(profile.bio)}</p>}

                {links.length > 0 && (
                  <div className={styles.links}>
                    {links.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t(link.label)}
                      </a>
                    ))}
                  </div>
                )}

                <div className={styles.cardButtons}>
                  <button
                    type="button"
                    onClick={() => setTab("information")}
                    className={`${styles.button} ${styles.buttonGhost}`}
                  >
                    {t(text.editProfile)}
                  </button>

                  <button
                    type="button"
                    onClick={logout}
                    className={`${styles.button} ${styles.buttonDanger}`}
                  >
                    {t(text.logout)}
                  </button>
                </div>
              </div>
            </WindowBox>
          </aside>

          <div className={styles.column}>
            <div className={styles.tabs} role="tablist">
              {TABS.map((item) => (
                <button
                  type="button"
                  key={item}
                  role="tab"
                  aria-selected={tab === item}
                  onClick={() => setTab(item)}
                  className={`${styles.tab} ${
                    tab === item ? styles.tabActive : ""
                  }`}
                >
                  {t(tabLabels[item])}
                </button>
              ))}
            </div>

            {tab === "overview" && (
              <>
                <div className={styles.stats}>
                  <Stat value={inProgress} label={t(text.continuing)} />

                  <Stat
                    value={completed}
                    label={t(text.completed)}
                    color="green"
                  />

                  <Stat
                    value={badges.filter((badge) => badge.earned).length}
                    label={t(text.badge)}
                    color="purple"
                  />
                </div>

                <div className={styles.twoColumns}>
                  <WindowBox title={t("Eğitim Durumu")}>
                    <ProgressChart
                      completed={completed}
                      inProgress={inProgress}
                    />
                  </WindowBox>

                  <WindowBox title={t("Güncel Eğitimler")}>
                    {courses.length === 0 ? (
                      <p className={styles.empty}>{t(text.noCourses)}</p>
                    ) : (
                      <ul className={styles.courseList}>
                        {courses.map((course) => (
                          <li key={course.id}>
                            <div className={styles.courseRow}>
                              <span>{t(course.title)}</span>
                              <strong>%{t(course.progress)}</strong>
                            </div>

                            <div className={styles.progressTrack}>
                              <div
                                className={styles.progressFill}
                                style={{ width: `${course.progress}%` }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </WindowBox>
                </div>

                <WindowBox title={t("Rozetler")}>
                  <ul className={styles.badges}>
                    {badges.map((badge) => (
                      <li
                        key={badge.name}
                        className={`${styles.badge} ${
                          badge.earned
                            ? styles.badgeActive
                            : styles.badgeLocked
                        }`}
                      >
                        <div className={styles.badgeIcon}>
                          {t(badge.earned ? "✓" : "—")}
                        </div>

                        <p>{t(badge.name)}</p>
                      </li>
                    ))}
                  </ul>
                </WindowBox>
              </>
            )}

            {tab === "certificates" && (
              <WindowBox title={t("Sertifikalarım")}>
                {sertifikalar.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--tm-9a9aae-475569)" }}>
                    <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>★</div>
                    <h3 style={{ color: "var(--tm-white-0f172a)", marginBottom: "8px" }}>{t("Henüz bir sertifikan yok.")}</h3>
                    <p style={{ fontSize: "0.9rem" }}>{t("Bir kursu %100 tamamladığında sertifikan burada görünecek.")}</p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {sertifikalar.map((sertifika) => (
                      <div
                        key={sertifika.id}
                        onClick={() => setSecilenSertifika(sertifika)}
                        style={{
                          background: "var(--tm-rgba255255255003-rgba152342003)",
                          border: "1px solid var(--tm-rgba255255255008-rgba1523420128)",
                          padding: "16px 20px",
                          borderRadius: "12px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          cursor: "pointer",
                          transition: "border-color 0.2s"
                        }}
                      >
                        <div>
                          <span style={{ fontSize: "0.75rem", color: "var(--tm-3b82f6-1d4ed8)", fontWeight: 600, letterSpacing: "1px" }}>
                            {t((sertifika.category || "TAMAMLAMA SERTİFİKASI").toUpperCase())}
                          </span>
                          <h4 style={{ color: "var(--tm-white-0f172a)", margin: "4px 0", fontSize: "1.05rem" }}>{t(sertifika.title)}</h4>
                          <span style={{ fontSize: "0.85rem", color: "var(--tm-9a9aae-475569)" }}>
                            {t(sertifika.instructor ? `Eğitmen: ${sertifika.instructor} · ` : "")}
                            {t("Sertifika No:")}{" "}{t(sertifika.no)}
                          </span>
                        </div>
                        <span style={{ color: "var(--tm-3b82f6-1d4ed8)", fontSize: "0.9rem", fontWeight: 500 }}>{t("Görüntüle →")}</span>
                      </div>
                    ))}
                  </div>
                )}

                {secilenSertifika && (
                  <div style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    backdropFilter: "blur(6px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 99999,
                    padding: "20px"
                  }}>
                    <div style={{
                      background: "var(--tm-12121c-ffffff)",
                      border: "1px solid var(--tm-rgba255255255015-rgba152342014)",
                      borderRadius: "16px",
                      width: "100%",
                      maxWidth: "650px",
                      padding: "36px",
                      color: "var(--tm-white-0f172a)",
                      boxShadow: "0 25px 50px var(--tm-rgba00007-rgba152342018)",
                      position: "relative"
                    }}>
                      <button
                        type="button"
                        onClick={() => setSecilenSertifika(null)}
                        style={{
                          position: "absolute",
                          top: "20px",
                          right: "20px",
                          background: "var(--tm-rgba25525525501-rgba15234201)",
                          border: "none",
                          color: "var(--tm-white-0f172a)",
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.1rem"
                        }}
                      >
                        ✕
                      </button>

                      <div style={{ textAlign: "center", marginBottom: "24px" }}>
                        <span style={{ fontSize: "0.75rem", letterSpacing: "2px", color: "var(--tm-3b82f6-1d4ed8)", textTransform: "uppercase" }}>
                          {t("BAŞARI SERTİFİKASI")}
                        </span>
                        <h2 style={{ fontSize: "1.8rem", margin: "8px 0 4px 0" }}>{t(secilenSertifika.title)}</h2>
                        <p style={{ color: "var(--tm-9a9aae-475569)", fontSize: "0.85rem" }}>{t("Bu belge kursun tüm adımlarını başarıyla tamamlayan kursiyere verilmiştir.")}</p>
                      </div>

                      <div style={{
                        background: "var(--tm-rgba255255255003-rgba152342003)",
                        border: "1px dashed var(--tm-rgba25525525502-rgba152342014)",
                        borderRadius: "12px",
                        padding: "24px",
                        textAlign: "center",
                        marginBottom: "24px"
                      }}>
                        <p style={{ fontSize: "0.85rem", color: "var(--tm-9a9aae-475569)", marginBottom: "4px" }}>{t("Sertifika Sahibi")}</p>
                        <h3 style={{ fontSize: "1.4rem", color: "var(--tm-f8fafc-0f172a)", marginBottom: "16px" }}>{t(displayName)}</h3>
                        
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", textAlign: "left", fontSize: "0.85rem", borderTop: "1px solid var(--tm-rgba255255255008-rgba1523420128)", paddingTop: "16px" }}>
                          <div>
                            <span style={{ color: "var(--tm-9a9aae-475569)", display: "block" }}>{t("Sertifika Numarası")}</span>
                            <strong>{t(secilenSertifika.no)}</strong>
                          </div>
                          <div>
                            <span style={{ color: "var(--tm-9a9aae-475569)", display: "block" }}>{t("Tamamlanma Tarihi")}</span>
                            <strong>{t(tarihFormatla(secilenSertifika.tarih))}</strong>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          style={{
                            background: "#3b82f6",
                            color: "white",
                            border: "none",
                            padding: "10px 20px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: 500,
                            fontSize: "0.9rem"
                          }}
                        >
                          {t("🖨️ Yazdır / PDF İndir")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSecilenSertifika(null)}
                          style={{
                            background: "transparent",
                            border: "1px solid var(--tm-rgba25525525502-rgba152342014)",
                            color: "var(--tm-white-0f172a)",
                            padding: "10px 20px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: 500,
                            fontSize: "0.9rem"
                          }}
                        >
                          {t("Kapat")}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </WindowBox>
            )}

            {tab !== "overview" && tab !== "certificates" && (
              <WindowBox title={t(tabTitles[tab])}>
                <div className={styles.form}>
                  {tab === "information" && (
                    <>
                      <div className={styles.avatarRow}>
                        <Avatar profile={draft} small />

                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className={`${styles.button} ${styles.buttonPrimary}`}
                        >
                          {t(text.uploadPhoto)}
                        </button>

                        {draft.avatarUrl && (
                          <button
                            type="button"
                            onClick={removePhoto}
                            className={styles.textButton}
                          >
                            {t(text.remove)}
                          </button>
                        )}

                      </div>

                      <div className={styles.gridTwo}>
                        <Field label={t(text.fullName)}>
                          <input
                            className={styles.input}
                            value={draft.name}
                            onChange={(e) => setField("name", e.target.value)}
                          />
                        </Field>

                        <Field label={t(text.username)}>
                          <input
                            className={styles.input}
                            value={draft.username}
                            onChange={(e) =>
                              setField("username", e.target.value)
                            }
                            placeholder={t("ornek_kullanici")}
                          />
                        </Field>

                        <Field label={t(text.email)}>
                          <input
                            type="email"
                            className={styles.input}
                            value={draft.email}
                            onChange={(e) => setField("email", e.target.value)}
                          />
                        </Field>

                        <Field label={t(text.phone)}>
                          <input
                            type="tel"
                            className={styles.input}
                            value={draft.phone}
                            onChange={(e) => setField("phone", e.target.value)}
                            placeholder="+90 555 123 45 67"
                          />
                        </Field>

                        <Field label={t(text.birthDate)}>
                          <input
                            type="date"
                            className={styles.input}
                            value={draft.birthDate}
                            onChange={(e) =>
                              setField("birthDate", e.target.value)
                            }
                          />
                        </Field>

                        <Field label={t(text.city)}>
                          <input
                            className={styles.input}
                            value={draft.city}
                            onChange={(e) => setField("city", e.target.value)}
                          />
                        </Field>
                      </div>

                      <Field label={t(`${text.about} (${draft.bio.length}/300)`)}>
                        <textarea
                          rows={4}
                          maxLength={300}
                          className={styles.input}
                          value={draft.bio}
                          onChange={(e) => setField("bio", e.target.value)}
                        />
                      </Field>

                      <div className={styles.gridThree}>
                        <Field label={t("LinkedIn")}>
                          <input
                            className={styles.input}
                            value={draft.linkedin}
                            onChange={(e) =>
                              setField("linkedin", e.target.value)
                            }
                            placeholder={t("linkedin.com/in/...")}
                          />
                        </Field>

                        <Field label={t("GitHub")}>
                          <input
                            className={styles.input}
                            value={draft.github}
                            onChange={(e) => setField("github", e.target.value)}
                            placeholder={t("github.com/...")}
                          />
                        </Field>

                        <Field label={t(text.website)}>
                          <input
                            className={styles.input}
                            value={draft.website}
                            onChange={(e) =>
                              setField("website", e.target.value)
                            }
                            placeholder={t("example.com")}
                          />
                        </Field>
                      </div>
                    </>
                  )}

                  {tab === "learning" && (
                    <>
                      <Field label={t(text.learningGoal)}>
                        <input
                          className={styles.input}
                          value={draft.learningGoal}
                          onChange={(e) =>
                            setField("learningGoal", e.target.value)
                          }
                          placeholder={t("Örn. Web geliştirici olmak")}
                        />
                      </Field>

                      <Field label={t(text.interests)}>
                        <div className={styles.addRow}>
                          <input
                            className={styles.input}
                            value={interestText}
                            placeholder={t("Örn. React")}
                            onChange={(e) => setInterestText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addInterest();
                              }
                            }}
                          />

                          <button
                            type="button"
                            onClick={addInterest}
                            className={`${styles.button} ${styles.buttonPrimary}`}
                          >
                            {t(text.add)}
                          </button>
                        </div>
                      </Field>

                      {draft.interests.length > 0 && (
                        <div className={styles.chips}>
                          {draft.interests.map((interest) => (
                            <span key={interest} className={styles.chip}>
                              {t(interest)}

                              <button
                                type="button"
                                onClick={() =>
                                  setField(
                                    "interests",
                                    draft.interests.filter(
                                      (item) => item !== interest
                                    )
                                  )
                                }
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <h3 className={styles.subTitle}>
                        {t(text.completedCourses)}
                      </h3>

                      {completed === 0 ? (
                        <p className={styles.empty}>
                          {t(text.noCompletedCourses)}
                        </p>
                      ) : (
                        <ul className={styles.completedList}>
                          {courses
                            .filter((course) => course.progress === 100)
                            .map((course) => (
                              <li key={course.id}>{t(course.title)}</li>
                            ))}
                        </ul>
                      )}
                    </>
                  )}

                  <div className={styles.bottomBar}>
                    <button
                      type="button"
                      onClick={save}
                      disabled={!dirty}
                      className={`${styles.button} ${styles.buttonPrimary}`}
                    >
                      {t(text.save)}
                    </button>

                    {dirty && (
                      <button
                        type="button"
                        onClick={() => setDraft(profile)}
                        className={styles.textButton}
                      >
                        {t(text.cancel)}
                      </button>
                    )}

                    {message && (
                      <span
                        role="status"
                        className={`${styles.message} ${
                          message.ok ? styles.success : styles.error
                        }`}
                      >
                        {t(message.text)}
                      </span>
                    )}
                  </div>
                </div>
              </WindowBox>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
