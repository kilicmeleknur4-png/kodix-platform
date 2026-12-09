// components/ProfilAvatar.tsx
"use client";

import { useCeviri } from "@/app/ceviri";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { aktifKullanici } from "../app/auth";

const PROFILE_PREFIX = "profil:v2:";

/* ---------- Yardımcı fonksiyonlar ---------- */

function getProfileKey() {
  const user = aktifKullanici();
  const email = user?.email?.trim().toLowerCase();
  return `${PROFILE_PREFIX}${email || "misafir"}`;
}

function readProfile(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(getProfileKey());
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

/** Kayıtlı profil fotoğrafını döndürür (yoksa boş metin). */
export function getAvatarUrl(): string {
  return String(readProfile().avatarUrl ?? "");
}

/** Profil fotoğrafını kaydeder ve tüm sayfalara haber verir. */
export function setAvatarUrl(url: string) {
  const profile = readProfile();
  const user = aktifKullanici();

  localStorage.setItem(
    getProfileKey(),
    JSON.stringify({
      ...profile,
      email: profile.email || user?.email || "",
      avatarUrl: url,
    })
  );

  window.dispatchEvent(new Event("profil-guncellendi"));
}

/** "Meleknur Kılıç" -> "MK" */
function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].charAt(0).toLocaleUpperCase("tr-TR");
  return (
    parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
  ).toLocaleUpperCase("tr-TR");
}

/** Resmi 256x256 kare olarak kırpıp küçültür. */
async function resizeImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Dosya okunamadı."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Resim açılamadı."));
    image.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas oluşturulamadı.");

  const size = Math.min(img.width, img.height);
  ctx.drawImage(
    img,
    (img.width - size) / 2,
    (img.height - size) / 2,
    size,
    size,
    0,
    0,
    256,
    256
  );

  return canvas.toDataURL("image/jpeg", 0.85);
}

/* ---------- Bileşen ---------- */

type Props = {
  /** Piksel cinsinden çap. Navbar için 48, menü için 60 gibi. */
  size?: number;
  /** true ise tıklanınca fotoğraf seçtirir. */
  editable?: boolean;
  /** Harf gösterilecekse kaç harf: "MK" için 2, "M" için 1. */
  letters?: 1 | 2;
  className?: string;
};

export default function ProfilAvatar({
  size = 48,
  editable = false,
  letters = 2,
  className,
}: Props) {
  const t = useCeviri();
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [hover, setHover] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function refresh() {
      setUrl(getAvatarUrl());
      const user = aktifKullanici();
      setName(user?.ad || user?.email || "");
    }

    refresh();

    window.addEventListener("profil-guncellendi", refresh);
    window.addEventListener("auth-degisti", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("profil-guncellendi", refresh);
      window.removeEventListener("auth-degisti", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Lütfen bir resim dosyası seç.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("Resim en fazla 10 MB olabilir.");
      return;
    }

    setBusy(true);
    try {
      setAvatarUrl(await resizeImage(file));
    } catch {
      alert("Fotoğraf yüklenemedi.");
    } finally {
      setBusy(false);
    }
  }

  const text = letters === 1 ? initials(name).charAt(0) : initials(name);

  const circle = url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={t("Profil fotoğrafı")}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        display: "block",
      }}
    />
  ) : (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #3b82f6, #a855f7)",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: size * 0.36,
      }}
    >
      {t(text)}
    </div>
  );

  if (!editable) {
    return (
      <span className={className} style={{ display: "inline-flex" }}>
        {t(circle)}
      </span>
    );
  }

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={onFile}
      />

      <button
        type="button"
        className={className}
        onClick={() => fileRef.current?.click()}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        title={t("Fotoğrafı değiştir")}
        aria-label={t("Fotoğrafı değiştir")}
        style={{
          position: "relative",
          padding: 0,
          border: "none",
          background: "transparent",
          borderRadius: "50%",
          cursor: "pointer",
          display: "inline-flex",
          flexShrink: 0,
        }}
      >
        {t(circle)}

        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.55)",
            color: "var(--tm-white-0f172a)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: size * 0.35,
            opacity: hover || busy ? 1 : 0,
            transition: "opacity 0.2s",
            pointerEvents: "none",
          }}
        >
          {t(busy ? "…" : "📷")}
        </span>
      </button>
    </>
  );
}