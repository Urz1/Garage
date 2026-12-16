import type { Metadata } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/content/brand";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description:
    "Auto service in Halifax, Nova Scotia. Explore every wheel-corner component in 3D, book in under 30 seconds, and earn rewards on your Saltline Card.",
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "The Atlantic is hard on your car. We take it apart so you don't have to.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${inter.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full bg-[#0B0F14] text-[#F4F1EA] antialiased selection:bg-[#FF5A1F]/30 selection:text-[#F4F1EA]">
        {children}
      </body>
    </html>
  );
}
