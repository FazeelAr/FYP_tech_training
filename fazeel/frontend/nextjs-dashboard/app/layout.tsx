import type { Metadata } from "next";
import "@/app/globals.css";
import { inter } from "@/app/ui/fonts";

export const metadata: Metadata = {
  title: "Next.js Dashboard (Chapters 1–5)",
  description: "Basic Next.js Learn Dashboard App covering Chapters 1 to 5.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
