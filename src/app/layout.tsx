import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HireSense AI — Teknik Mülakat & CV Değerlendirme Simülatörü",
  description:
    "Google Gemini ve ileri düzey Prompt Engineering teknikleri (Prompt Chaining, Role Prompting, Few-Shot, Structured Output, Mini-RAG Rubrik, Tool Calling) ile çalışan yapay zeka destekli teknik mülakat ve CV analiz platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}
