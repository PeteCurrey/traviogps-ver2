import type { Metadata } from "next";
import { Work_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { MainProvider } from "@/components/providers/MainProvider";
import { LenisProvider } from "@/components/providers/LenisProvider";

/**
 * Syne is the BRAND layer only: the Travio wordmark and the splash.
 * A logo is a mark, not body copy, so it sits outside the 200/300
 * weight rule that governs the rest of the type system.
 */
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-brand",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["200", "300"],
  variable: "--font-work",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Travio | Premium GPS Tracking for Supercars, Luxury Cars & Motorhomes",
  description:
    "Thatcham-certified GPS tracking for supercars, luxury SUVs, motorhomes, caravans, and motorcycles. Real-time tracking, remote immobilisation, 24/7 monitoring. Installed at your door.",
  keywords:
    "GPS tracker, Thatcham S5, Thatcham S7, supercar tracker, luxury car tracker, motorhome tracker, motorcycle tracker, UK",
  openGraph: {
    title: "Travio | Premium GPS Tracking",
    description:
      "Thatcham-certified GPS tracking for supercars, luxury cars & motorhomes. Installed at your door.",
    type: "website",
    locale: "en_GB",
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
      suppressHydrationWarning
      className={`${workSans.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Travio",
              "url": "https://travio.co.uk",
              "logo": "https://travio.co.uk/logo.png",
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+443300600499",
                "contactType": "customer service"
              }
            })
          }}
        />
      </head>
      <body className="antialiased font-work bg-travio-bg text-travio-text">
        <MainProvider>
          <LenisProvider>{children}</LenisProvider>
        </MainProvider>
      </body>
    </html>
  );
}
