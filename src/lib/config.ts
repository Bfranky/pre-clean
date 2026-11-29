export const BUSINESS_CONFIG = {
  name: "Pro-Cleaning Service",
  tagline: "Spotless homes and offices across Lagos, quoted clearly before we start.",
  city: "Lagos",
  country: "Nigeria",
  phoneDisplay: "+234 800 000 0000",
  phoneHref: "tel:+2348000000000",
  whatsappNumber: "2348000000000",
  email: "quotes@procleaningservice.com",
  serviceAreas: "Lekki, Victoria Island, Ikoyi, Ikeja, Surulere, Yaba & Mainland",
  workingHours: "Mon – Sat: 7:00 AM – 7:00 PM · Sun: By appointment",
  responseTimeframe: "2 hours",
  googleBusinessProfileUrl: "https://maps.google.com/?q=Lagos,Nigeria",
  socialLinks: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },
} as const;

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encoded}`;
}
