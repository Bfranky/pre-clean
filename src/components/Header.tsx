"use client";

import { useEffect, useState } from "react";
import { BUSINESS_CONFIG } from "@/lib/config";

export function Header() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <header className="sticky top-0 z-40 border-b border-brand/20 bg-base/95 backdrop-blur dark:border-base/20 dark:bg-brand/95">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#"
          className="flex min-h-[44px] items-center gap-2.5 text-lg font-bold tracking-tight sm:text-xl"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-control bg-brand text-base shadow-sm dark:bg-base dark:text-brand"
          >
            <svg
              viewBox="0 0 36 36"
              fill="none"
              className="h-6 w-6"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 17L18 6L31 17"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 15.5V27.5H26V15.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M27.5 6L28.5 8.5L31 9.5L28.5 10.5L27.5 13L26.5 10.5L24 9.5L26.5 8.5L27.5 6Z"
                fill="#D4A024"
              />
              <path
                d="M8.5 23.5C12.5 28 21.5 28.5 27.5 23"
                stroke="#D4A024"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span>
              Prime<span className="text-accent">Glow</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">
              Cleaning
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm font-bold md:flex"
        >
          <a href="/#services" className="hover:opacity-75">
            Services
          </a>
          <a href="/#faq" className="hover:opacity-75">
            FAQ
          </a>
          <a href="/#contact" className="hover:opacity-75">
            Contact
          </a>
          <a href="/admin" className="hover:opacity-75">
            Admin
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="min-h-[44px] rounded-control border border-brand/30 px-3 text-sm font-bold transition-opacity hover:opacity-80 dark:border-base/30"
          >
            {isDark ? "Light" : "Dark"}
          </button>

          <a
            href="#booking-form"
            className="inline-flex min-h-[44px] items-center justify-center rounded-control bg-brand px-4 text-sm font-bold text-base transition-opacity hover:opacity-90 dark:bg-base dark:text-brand sm:px-5 sm:text-[16px]"
          >
            Book now
          </a>
        </div>
      </div>
    </header>
  );
}
