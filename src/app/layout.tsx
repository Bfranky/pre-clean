import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { BUSINESS_CONFIG } from "@/lib/config";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BUSINESS_CONFIG.name} | Home & Office Cleaning in ${BUSINESS_CONFIG.city}`,
  description: `Book reliable home, office, deep, move-in/move-out, and post-construction cleaning in ${BUSINESS_CONFIG.city}. Get a clear quote in 2 minutes.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: BUSINESS_CONFIG.name,
    description: metadata.description,
    telephone: BUSINESS_CONFIG.phoneDisplay,
    email: BUSINESS_CONFIG.email,
    areaServed: BUSINESS_CONFIG.serviceAreas,
    openingHours: BUSINESS_CONFIG.workingHours,
    address: {
      "@type": "PostalAddress",
      addressLocality: BUSINESS_CONFIG.city,
      addressCountry: "NG",
    },
  };

  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen bg-base font-sans text-base/0 text-[16px] leading-relaxed text-brand antialiased transition-colors dark:bg-brand dark:text-base sm:text-[18px]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
