import type { Metadata } from "next";
import "@/app/globals.css";
import { inter } from "@/app/ui/fonts";

export const metadata: Metadata = {
  title: "TenderPulse",
  description: "Tender notices, document analysis, and compliance review dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-[#0f1115] text-sm text-neutral-100 antialiased md:text-base`}>
        {children}
      </body>
    </html>
  );
}
