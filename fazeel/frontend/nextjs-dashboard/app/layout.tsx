import type { Metadata } from "next";
import "@/app/globals.css";
import { inter } from "@/app/ui/fonts";

export const metadata: Metadata = {
  title: "TenderPulse — Tender Readiness Dashboard",
  description: "AI Tender Readiness and Response Platform (Chapters 1–5 & Walking Skeleton).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-slate-950 text-slate-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
