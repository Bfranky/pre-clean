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
      "Based on property size, dirt level, cleaning type, and extras—always agreed upfront.",
  },
  {
    question: "Do I need to provide water and power?",
    answer:
      "Let us know in the form so our team plans ahead if water or power is limited.",
  },
  {
    question: "How soon can you come?",
    answer:
      "We quote within 2 hours and can usually schedule within 24–48 hours.",
  },
  {
    question: "What areas do you cover?",
    answer: `${BUSINESS_CONFIG.serviceAreas}.`,
  },
  {
    question: "How do I pay?",
    answer: "Bank transfer or cash, confirmed clearly with your quote.",
  },
  {
    question: "What if something is missed?",
    answer:
      "Message us within 24 hours and we will fix any missed spot at no extra charge.",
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
