import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Firestore Manager | Seamless Data Control",
  description: "A premium, sheet-like manager for your Firebase Firestore data.",
};

import { Providers } from "@/components/Providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} font-sans min-h-screen apple-gradient antialiased selection:bg-accent/20`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
