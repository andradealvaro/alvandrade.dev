"use client";

import type { MouseEvent } from "react";
import { localePath, locales, type Locale } from "@/i18n/content";
import { useContent } from "@/i18n/locale-context";

const LABEL: Record<Locale, string> = { pt: "PT", en: "EN" };
const HREF_LANG: Record<Locale, string> = { pt: "pt-BR", en: "en" };

// Two links, not a toggle: each language is its own page, and the section the
// reader is on comes along so switching doesn't throw them back to the top.
export function LanguageSwitch() {
  const { locale, ui } = useContent();

  const keepSection = (target: Locale) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    window.location.assign(localePath[target] + window.location.hash);
  };

  return (
    <nav
      aria-label={ui.languageSwitch.label}
      className="flex h-9 shrink-0 items-center rounded-full border border-border bg-bg-subtle p-1 font-mono text-[11px]"
    >
      {locales.map((target) => {
        const current = target === locale;
        return (
          <a
            key={target}
            href={localePath[target]}
            hrefLang={HREF_LANG[target]}
            lang={HREF_LANG[target]}
            aria-current={current ? "page" : undefined}
            title={current ? undefined : ui.languageSwitch.other}
            onClick={current ? (e) => e.preventDefault() : keepSection(target)}
            className={`flex h-7 items-center rounded-full px-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              current ? "bg-accent text-accent-fg" : "text-fg-muted hover:text-fg"
            }`}
          >
            {LABEL[target]}
          </a>
        );
      })}
    </nav>
  );
}
