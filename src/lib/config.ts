export const BUSINESS_CONFIG = {
  name: "PrimeGlow Cleaning",
  tagline: "Elevating clean. Enhancing your space.",
  city: "Lagos",
  country: "Nigeria",
  phoneDisplay: "+234 810 909 7406",
  phoneHref: "tel:+2348109097406",
  secondaryPhoneDisplay: "+234 812 141 4107",
  secondaryPhoneHref: "tel:+2348121414107",
  whatsappNumber: "2348109097406",
  email: "primeglow.ng@gmail.com",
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
