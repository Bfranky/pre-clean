# B-Frankie Cleaning — Landing Page

Single-page Next.js (App Router + TypeScript + Tailwind CSS) booking-request website built from the **Cleaning Service Landing Page – Specification (v1.0)**.

## Design & Technical Highlights

- **Strict Two-Colour System**: Deep green (`#0F5C4D` as `brand`) and White (`#FFFFFF` as `base`), with optional light/dark mode toggle in the header. No third colour is defined in `tailwind.config.ts`.
- **Single-Page Booking Form (`#booking-form`)**:
  - Five labelled blocks on one page: **Contact**, **Property**, **Condition**, **Service**, **Access & Final**.
  - **8 required fields**: Full name, Phone number (10–14 digits), Location, Property type (+ conditional bedroom/room count), Water source, Level of dirt, Type of cleaning, and Consent.
  - Conditional follow-ups for Flat bedrooms, Duplex floors, Office rooms & company name, Apartment room count (4+), and Compound size.
  - Multi-photo upload (up to 10 JPG/PNG/WebP images, max 5 MB each) with live thumbnails and removal.
  - Honeypot spam protection and in-memory rate limiting in `POST /api/quote`.
- **SEO & Accessibility**: `LocalBusiness` JSON-LD structured data, visible focus outlines, minimum 44px tap targets, and bold inline validation messages that scroll to the first missing field without clearing user input.

## Getting Started

```bash
cd b-frankie-cleaning
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Customizing Business Details

Edit `src/lib/config.ts` to update:
- Business name, phone number, WhatsApp number, and email
- Service areas and working hours
- Quote response timeframe and social / Google Business Profile links
