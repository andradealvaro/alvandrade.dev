"use client";

import { motion } from "framer-motion";
import { ThemeToggle } from "./theme-toggle";
import { DOWNLOAD_DISABLED, DownloadPdfButton } from "./download-pdf-button";
import { useActiveSection } from "./use-active-section";
import { LanguageSwitch } from "./language-switch";
import { useContent } from "@/i18n/locale-context";
import type { Ui } from "@/i18n/ui";

// Section ids stay the same in both languages so shared links keep working.
const NAV_LINKS: { id: string; key: keyof Ui["nav"] }[] = [
  { id: "sobre", key: "about" },
  { id: "experiencia", key: "experience" },
  { id: "projetos", key: "projects" },
  { id: "cursos", key: "courses" },
  { id: "formacao", key: "education" },
];

const NAV_IDS = NAV_LINKS.map((link) => link.id);

export function Header() {
  const activeId = useActiveSection(NAV_IDS);
  const { ui } = useContent();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md transition-all dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <a href="#top" className="[perspective:600px]">
          <motion.span
            whileHover={{ rotateY: 360 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="inline-block font-display text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            alv<span className="text-emerald-500 dark:text-emerald-400">.dev</span>
          </motion.span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = link.id === activeId;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`font-mono text-xs uppercase tracking-wider transition-colors ${
                  isActive
                    ? "border-b-2 border-emerald-500 pb-1 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                {ui.nav[link.key]}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitch />
          <ThemeToggle />
          {!DOWNLOAD_DISABLED && (
            <div className="hidden sm:block">
              <DownloadPdfButton variant="ghost" />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
