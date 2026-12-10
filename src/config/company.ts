export const COMPANY_INFO = {
  legalName: "HUTECO Infrastructure Development Private Limited",
  brandName: "HUTECO",
  companyType: "Private Limited Company",
  industry:
    "Construction, Infrastructure Development, Civil Engineering, Architectural Design, and Building Solutions",
  address: {
    line1: "No. 29, Vasamalai Nagar,",
    line2: "Natham Road, Adiyanuthu,",
    city: "Dindigul",
    state: "Tamil Nadu",
    postalCode: "624003",
    country: "India",
    full: "No. 29, Vasamalai Nagar, Natham Road, Adiyanuthu, Dindigul, Tamil Nadu – 624003, India",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=No.+29,+Vasamalai+Nagar,+Natham+Road,+Adiyanuthu,+Dindigul,+Tamil+Nadu+624003,+India",
  },
  phones: [
    { display: "+91 84387 64561", raw: "8438764561", e164: "918438764561" },
    { display: "+91 63743 87352", raw: "6374387352", e164: "916374387352" },
  ],
  gstin: "33AAHCH2382L1ZF",
  cin: "U43299TZ2024PTC030829",
  directors: ["Vignesh Sankar", "Vishnu Kumar"],
  capital: {
    authorised: "Rs 1,00,000",
    paidUp: "Rs 50,000",
  },
} as const;

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && configured.length > 0) {
    return configured.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export function getWhatsAppContactUrl(message: string): string {
  const primaryPhone = COMPANY_INFO.phones[0].e164;
  return `https://wa.me/${primaryPhone}?text=${encodeURIComponent(message)}`;
}
