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
  title: "Travio | GPS Vehicle Tracking & Fleet Management UK",
  description:
    "Fleet management for UK businesses. Live GPS vehicle tracking, connected HD dash cams, digital driver checks and job management in a single platform.",
  keywords:
    "fleet management, GPS vehicle tracking, fleet tracking UK, connected dash cams, driver checks, job management, telematics",
  openGraph: {
    title: "Travio | GPS Vehicle Tracking & Fleet Management UK",
    description:
      "Live GPS vehicle tracking, connected dash cams, driver checks and job management for UK business fleets.",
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
