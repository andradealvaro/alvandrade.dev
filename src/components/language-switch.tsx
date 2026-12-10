"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Languages } from "lucide-react";
import { localePath, locales, type Locale } from "@/i18n/content";
import { useContent } from "@/i18n/locale-context";

const SHORT: Record<Locale, string> = { pt: "PT", en: "EN" };
const NAME: Record<Locale, string> = { pt: "Português", en: "English" };
const HREF_LANG: Record<Locale, string> = { pt: "pt-BR", en: "en" };

// Menu of languages. Each one is its own page, and choosing one opens it from
// the top: carrying the section along made the page land in the middle.
export function LanguageSwitch() {
  const { locale, ui } = useContent();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${ui.languageSwitch.label}: ${NAME[locale]}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-bg-subtle pl-3 pr-2.5 font-mono text-xs text-fg transition-colors hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Languages size={14} className="text-accent" aria-hidden />
        {SHORT[locale]}
        <ChevronDown
          size={13}
          aria-hidden
          className={`text-fg-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-lg border border-border bg-panel p-1 shadow-xl"
          >
            {locales.map((target) => {
              const current = target === locale;
              return (
                <li key={target}>
                  <a
                    href={localePath[target]}
                    hrefLang={HREF_LANG[target]}
                    lang={HREF_LANG[target]}
                    aria-current={current ? "page" : undefined}
                    onClick={(event) => {
                      if (current) {
                        event.preventDefault();
                        setOpen(false);
                      }
                    }}
                    className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                      current ? "text-accent" : "text-fg hover:bg-bg-subtle"
                    }`}
                  >
                    {NAME[target]}
                    {current && <Check size={14} aria-hidden />}
                  </a>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
