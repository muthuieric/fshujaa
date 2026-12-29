import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import "./globals.css";
import RegisterServiceWorker from "@/components/pwa/RegisterServiceWorker";
import { LanguageProvider } from "@/lib/i18n/client";
import { getLanguage } from "@/lib/i18n/server";
import ToasterProvider from "@/components/providers/ToasterProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "F-Shujaa",
  description: "Shaping future leaders",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getLanguage();

  return (
    <ClerkProvider>
      <html lang={language}>
        <body className={inter.className}>
          <LanguageProvider language={language}>
            <ToasterProvider />
            {children}
          </LanguageProvider>
          <RegisterServiceWorker />
        </body>
      </html>
    </ClerkProvider>
  );
}
