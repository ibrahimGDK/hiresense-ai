import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HireSense AI — Teknik Mülakat & CV Değerlendirme Uygulaması",
  description:
    "Google Gemini API ve Role Prompting, Few-Shot Prompting, Structured Output teknikleriyle geliştirilmiş teknik mülakat ve CV değerlendirme web uygulaması.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
