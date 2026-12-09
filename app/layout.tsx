import type { ReactNode } from "react";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";
import { TERCIH_BETIGI } from "./tercihBetigi";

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
        <Navbar />
        {children}
        <Footer />
        <ChatWidget /> {/* Sağ köşede görünecek yapay zeka asistanı */}
      </body>
    </html>
  );
}