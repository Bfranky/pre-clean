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
          className="flex min-h-[44px] items-center gap-2 text-lg font-bold tracking-tight sm:text-xl"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-control bg-brand text-sm font-bold text-base dark:bg-base dark:text-brand"
          >
            PC
          </span>
          <span>{BUSINESS_CONFIG.name}</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm font-bold md:flex"
        >
          <a href="#services" className="hover:opacity-75">
            Services
          </a>
          <a href="#faq" className="hover:opacity-75">
            FAQ
          </a>
          <a href="#contact" className="hover:opacity-75">
            Contact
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
