import type { Metadata } from "next";
import localFont from "next/font/local";
import { ClerkProvider } from "@clerk/nextjs";

import "./globals.css";
import RegisterServiceWorker from "@/components/pwa/RegisterServiceWorker";
import SyncProgress from "@/components/pwa/SyncProgress";
import { LanguageProvider } from "@/lib/i18n/client";
import { getLanguage } from "@/lib/i18n/server";
import ToasterProvider from "@/components/providers/ToasterProvider";

// Kept with the site, so it loads from the same place as everything else
const ubuntu = localFont({ src: "./fonts/ubuntu-sans.woff2", weight: "100 800", variable: "--font-ubuntu", display: "swap" });

export const metadata: Metadata = {
  title: "F-Shujaa",
  description: "Learn tech skills on the phone in your hand. Free lessons in English and Kiswahili, made for slow internet.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getLanguage();

  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: "#123c69", colorText: "#12202f", fontFamily: "inherit", borderRadius: "0.375rem" } }}>
      <html lang={language} className={ubuntu.variable}>
        <body>
          <LanguageProvider language={language}>
            <ToasterProvider />
            {children}
          </LanguageProvider>
          <RegisterServiceWorker />
          <SyncProgress />
        </body>
      </html>
    </ClerkProvider>
  );
}
