import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { COMPANY_INFO, getSiteUrl } from "@/config/company";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${COMPANY_INFO.legalName} | Construction, Architecture & Engineering`,
    template: `%s | ${COMPANY_INFO.brandName}`,
  },
  description:
    "HUTECO Infrastructure Development Private Limited delivers construction, architectural design, civil engineering, and building solutions in Dindigul, Tamil Nadu.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: COMPANY_INFO.legalName,
    title: `${COMPANY_INFO.legalName} | Building Spaces. Growing Possibilities.`,
    description:
      "Construction, architectural design, civil engineering, and transparent building cost estimation.",
    images: [
      {
        url: "/images/hero-architecture.jpg",
        width: 1200,
        height: 675,
        alt: "Modern architectural building surrounded by natural greenery",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: COMPANY_INFO.legalName,
    description: COMPANY_INFO.industry,
    url: siteUrl,
    telephone: COMPANY_INFO.phones.map((p) => p.display),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${COMPANY_INFO.address.line1} ${COMPANY_INFO.address.line2}`,
      addressLocality: COMPANY_INFO.address.city,
      addressRegion: COMPANY_INFO.address.state,
      postalCode: COMPANY_INFO.address.postalCode,
      addressCountry: "IN",
    },
    taxID: COMPANY_INFO.gstin,
  };

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-[#F5F5F2] text-[#101110] antialiased selection:bg-[#DCE5D9] selection:text-[#101110]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
