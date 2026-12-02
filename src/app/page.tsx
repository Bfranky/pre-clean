import Image from "next/image";
import { BookingForm } from "@/components/BookingForm";
import { FaqSection } from "@/components/FaqSection";
import { Header } from "@/components/Header";
import { buildWhatsAppUrl, BUSINESS_CONFIG } from "@/lib/config";

const STEPS = [
  {
    number: "01",
    title: "Tell us",
    description:
      "Fill in the 2-minute form with your area, property type, and the kind of clean you need.",
  },
  {
    number: "02",
    title: "Show us",
    description:
      "Add quick photos of the rooms if you can. We send a clear, honest quote within 2 hours.",
  },
  {
    number: "03",
    title: "We clean",
    description:
      "Approve the price, pick your time, and our trained team arrives with equipment and supplies.",
  },
];

const SERVICES = [
  {
    title: "Home cleaning",
    description:
      "Routine or one-off cleaning for flats, duplexes, and self-contained rooms.",
  },
  {
    title: "Office cleaning",
    description:
      "Desks, washrooms, reception areas, and shared spaces kept spotless for your team.",
  },
  {
    title: "Deep cleaning",
    description:
      "Top-to-bottom scrubbing for kitchens, bathrooms, tiles, fans, and hard-to-reach corners.",
  },
  {
    title: "Move-in / move-out cleaning",
    description:
      "Full sanitising before you unpack or hand over keys to a landlord or new tenant.",
  },
  {
    title: "Post-construction cleaning",
    description:
      "Safe removal of cement dust, paint spots, and builder debris after renovation.",
  },
  {
    title: "Compound and outdoor cleaning",
    description:
      "Sweeping, pressure washing, and clearing paved yards, balconies, and gates.",
  },
];

const TRUST_POINTS = [
  {
    title: "Vetted and trained cleaners",
    description:
      "Every cleaner is background-checked, trained on our checklist, and supervised.",
  },
  {
    title: "Clear quote before any work starts",
    description:
      "No surprise charges at the door. You agree to the full price upfront.",
  },
  {
    title: "Own equipment and cleaning products",
    description:
      "We bring vacuums, mops, and safe cleaning solutions unless you prefer yours.",
  },
  {
    title: "Flexible scheduling, including weekends",
    description:
      "Book morning or afternoon slots during the week or on Saturdays.",
  },
];

export default function HomePage() {
  const quickWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${BUSINESS_CONFIG.name}, I would like to ask for a cleaning quote.`
  );

  return (
    <div className="min-h-screen bg-base text-brand dark:bg-brand dark:text-base">
      <Header />

      <main>
        {/* 2. Hero Banner */}
        <section className="mx-auto max-w-[1100px] px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
          <div className="grid items-center gap-8 rounded-card border border-brand/20 bg-brand/[0.03] p-6 dark:border-base/20 dark:bg-base/[0.04] sm:p-10 lg:grid-cols-12 lg:gap-10">
            <div className="text-center lg:col-span-6 lg:text-left">
              <span className="inline-block rounded-full border border-accent/60 bg-accent/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand dark:text-accent">
                Trusted Cleaning Across {BUSINESS_CONFIG.city}
              </span>
              <h1 className="mt-4 text-[30px] font-bold leading-tight tracking-tight sm:text-[42px]">
                Reliable home &amp; office cleaning, quoted clearly before we start.
              </h1>
              <p className="mx-auto mt-4 max-w-[560px] opacity-85 lg:mx-0">
                {BUSINESS_CONFIG.tagline} Serving homeowners, tenants,
                landlords, and offices across {BUSINESS_CONFIG.city}.
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <a
                  href="#booking-form"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-control bg-brand px-7 py-3 font-bold text-base transition-opacity hover:opacity-90 dark:bg-base dark:text-brand sm:w-auto"
                >
                  Get a free quote
                </a>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-control border border-brand/35 px-6 py-3 font-bold transition-colors hover:bg-brand/5 dark:border-base/35 dark:hover:bg-base/10 sm:w-auto"
                >
                  Chat on WhatsApp
                </a>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-3 border-t border-brand/15 pt-5 text-left dark:border-base/15">
                <div>
                  <p className="text-sm font-bold">2-hour quotes</p>
                  <p className="text-xs opacity-75">Clear upfront price</p>
                </div>
                <div>
                  <p className="text-sm font-bold">Vetted team</p>
                  <p className="text-xs opacity-75">Trained &amp; supervised</p>
                </div>
                <div>
                  <p className="text-sm font-bold">Full supplies</p>
                  <p className="text-xs opacity-75">Equipment included</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-card border border-brand/20 dark:border-base/20">
                <Image
                  src="/hero-banner.jpg"
                  alt="Spotless modern living space cleaned by PrimeGlow Cleaning"
                  width={1280}
                  height={720}
                  priority
                  className="h-[240px] w-full object-cover sm:h-[340px] lg:h-[400px]"
                />
                <div className="border-t border-brand/15 bg-base/95 px-4 py-3 text-sm font-bold dark:border-base/15 dark:bg-brand/95 sm:flex sm:items-center sm:justify-between">
                  <span>{BUSINESS_CONFIG.name}</span>
                  <span className="block text-xs opacity-80 sm:inline">
                    {BUSINESS_CONFIG.workingHours}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. How it works */}
        <section className="border-y border-brand/15 py-12 dark:border-base/15 sm:py-16">
          <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              How it works
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-card border border-brand/25 p-6 transition-colors hover:border-brand/50 dark:border-base/25 dark:hover:border-base/50"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-control bg-brand text-sm font-bold text-base dark:bg-base dark:text-brand">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 opacity-85">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Services */}
        <section
          id="services"
          className="mx-auto max-w-[1040px] px-4 py-12 sm:px-6 sm:py-16"
        >
          <h2 className="text-center text-2xl font-bold sm:text-3xl">
            Services we offer
          </h2>
          <p className="mt-2 text-center opacity-80">
            Pick what fits your space and we will tailor the quote.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="flex flex-col justify-between rounded-card border border-brand/25 p-6 transition-colors hover:border-brand/60 hover:bg-brand/[0.03] dark:border-base/25 dark:hover:border-base/60 dark:hover:bg-base/[0.04]"
              >
                <div>
                  <h3 className="text-xl font-bold">{service.title}</h3>
                  <p className="mt-2 opacity-85">{service.description}</p>
                </div>
                <a
                  href="#booking-form"
                  className="mt-5 inline-flex min-h-[44px] items-center font-bold underline underline-offset-4 hover:opacity-80"
                >
                  Request quote →
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Why choose us */}
        <section className="border-y border-brand/15 py-12 dark:border-base/15 sm:py-16">
          <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              Why choose {BUSINESS_CONFIG.name}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {TRUST_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="rounded-card border border-brand/25 p-6 dark:border-base/25"
                >
                  <h3 className="text-lg font-bold">{point.title}</h3>
                  <p className="mt-1.5 opacity-85">{point.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Booking form */}
        <BookingForm />

        {/* 7. FAQ */}
        <div className="border-t border-brand/15 dark:border-base/15">
          <FaqSection />
        </div>

        {/* 8. Contact strip */}
        <section
          id="contact"
          className="border-t border-brand/15 py-12 dark:border-base/15"
        >
          <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              Prefer to reach us directly?
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex min-h-[64px] flex-col justify-center rounded-card border border-brand/25 p-4 dark:border-base/25">
                <span className="text-sm font-bold opacity-75">Phone</span>
                <a
                  href={BUSINESS_CONFIG.phoneHref}
                  className="font-bold underline-offset-2 hover:underline"
                >
                  {BUSINESS_CONFIG.phoneDisplay}
                </a>
                <a
                  href={BUSINESS_CONFIG.secondaryPhoneHref}
                  className="mt-0.5 font-bold underline-offset-2 hover:underline"
                >
                  {BUSINESS_CONFIG.secondaryPhoneDisplay}
                </a>
              </div>

              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[64px] flex-col justify-center rounded-card border border-brand/25 p-4 transition-colors hover:bg-brand/5 dark:border-base/25 dark:hover:bg-base/10"
              >
                <span className="text-sm font-bold opacity-75">WhatsApp</span>
                <span className="font-bold">Message us directly</span>
              </a>

              <a
                href={`mailto:${BUSINESS_CONFIG.email}`}
                className="flex min-h-[64px] flex-col justify-center rounded-card border border-brand/25 p-4 transition-colors hover:bg-brand/5 dark:border-base/25 dark:hover:bg-base/10"
              >
                <span className="text-sm font-bold opacity-75">Email</span>
                <span className="truncate font-bold">{BUSINESS_CONFIG.email}</span>
              </a>

              <div className="flex min-h-[64px] flex-col justify-center rounded-card border border-brand/25 p-4 dark:border-base/25">
                <span className="text-sm font-bold opacity-75">
                  Hours &amp; Areas
                </span>
                <span className="text-sm font-bold">
                  {BUSINESS_CONFIG.workingHours}
                </span>
                <span className="mt-1 text-xs opacity-80">
                  {BUSINESS_CONFIG.serviceAreas}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <footer className="border-t border-brand/20 py-8 dark:border-base/20">
        <div className="mx-auto flex max-w-[1040px] flex-col items-center justify-between gap-4 px-4 text-sm sm:flex-row sm:px-6">
          <p className="font-bold">
            © {new Date().getFullYear()} {BUSINESS_CONFIG.name}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 font-bold">
            <a
              href={BUSINESS_CONFIG.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:opacity-80"
            >
              Instagram
            </a>
            <a
              href={BUSINESS_CONFIG.socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:opacity-80"
            >
              Facebook
            </a>
            <a
              href={BUSINESS_CONFIG.googleBusinessProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:opacity-80"
            >
              Google Business Profile
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
