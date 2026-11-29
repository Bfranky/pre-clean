"use client";

import { useState } from "react";
import { BUSINESS_CONFIG } from "@/lib/config";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How is the price decided?",
    answer:
      "Your quote depends on property size, current level of dirt, type of cleaning, and any extras you add. You always get a clear price before we start.",
  },
  {
    question: "Do I need to provide water and electricity?",
    answer:
      "Please tell us in the form whether borehole, well, or power is available. If water or power is limited, our team plans ahead and brings what is needed.",
  },
  {
    question: "How soon can you come?",
    answer:
      "We respond within 2 hours during working hours. Urgent jobs can often be scheduled within 24 to 48 hours depending on your area.",
  },
  {
    question: "What areas do you cover?",
    answer: `We currently serve ${BUSINESS_CONFIG.serviceAreas}. Ask us on WhatsApp if your street is nearby.`,
  },
  {
    question: "How do I pay?",
    answer:
      "You can pay by bank transfer or cash. Payment terms are confirmed clearly with your quote before the clean begins.",
  },
  {
    question: "What if I am not happy with the result?",
    answer:
      "Tell the team lead before they leave or message us within 24 hours. We will come back to fix any missed spot at no extra charge.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-[780px] px-4 py-12 sm:px-6 sm:py-16">
      <h2 className="text-center text-2xl font-bold sm:text-3xl">
        Common questions
      </h2>
      <p className="mt-2 text-center opacity-80">
        Straight answers before you request a quote.
      </p>

      <div className="mt-8 space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className="rounded-card border border-brand/25 dark:border-base/25"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold"
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className="text-xl leading-none">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-brand/15 px-5 py-4 opacity-90 dark:border-base/15">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
