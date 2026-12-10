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

/**
 * The site-wide fallback, inherited by every page without metadata of its
 * own: the store, /vehicle-tracking, /dash-cams, /privacy and the four
 * industry pages among them.
 *
 * It used to be the fleet title, which was wrong on the store (private
 * owners, Thatcham trackers) long before the homepage changed. It now
 * names what Travio does for both audiences and leaves each page to be
 * specific. The homepage, /get-quote and the product pages override it.
 */
export const metadata: Metadata = {
  title: "Travio | Vehicle Tracking & Security UK",
  description:
    "Thatcham approved GPS trackers, connected dash cams and 24/7 UK monitoring. For private vehicles and for business fleets.",
  keywords:
    "GPS vehicle tracking, Thatcham S5 tracker, Thatcham S7 tracker, stolen vehicle recovery, connected dash cams, fleet tracking UK, telematics",
  openGraph: {
    title: "Travio | Vehicle Tracking & Security UK",
    description:
      "Thatcham approved trackers, remote immobilisation and a 24/7 UK control centre, for private vehicles and business fleets.",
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
