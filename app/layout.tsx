import type { ReactNode } from "react";
import type { Metadata } from "next";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";
import { TERCIH_BETIGI } from "./tercihBetigi";

// Her sayfanın tarayıcı sekmesinde bir başlığı olmalı (WCAG 2.4.2 Sayfa başlığı).
export const metadata: Metadata = {
  title: "KODİX — Online Yazılım Eğitim Platformu",
  description:
    "Eğitmenlerin kendi kurslarını ve notlarını paylaştığı, öğrencilerin adım adım ilerleyip sertifika aldığı yazılım eğitim platformu.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="tr" data-tema="koyu" suppressHydrationWarning>
      <head>
        {/* Kayıtlı tema ve dili sayfa çizilmeden önce uygular (yanıp sönme olmasın) */}
        <script dangerouslySetInnerHTML={{ __html: TERCIH_BETIGI }} />
      </head>
      <body>
        {/* Erişilebilirlik: klavye kullanıcıları menüyü atlayıp doğrudan içeriğe geçebilir */}
        <a href="#icerik" className="icerige-atla">
          İçeriğe atla
        </a>
        <Navbar />
        <div id="icerik" tabIndex={-1}>
          {children}
        </div>
        <Footer />
        <ChatWidget /> {/* Sağ köşede görünecek yapay zeka asistanı */}
      </body>
    </html>
  );
}