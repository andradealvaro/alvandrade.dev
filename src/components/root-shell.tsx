import type { ReactNode } from "react";
import { Space_Grotesk, Manrope, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { BootSequence } from "@/components/boot-sequence";
import { MotionProvider } from "@/components/motion-provider";
import { content, type Locale } from "@/i18n/content";
import { LocaleProvider } from "@/i18n/locale-context";
import "@/app/globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Runs before paint so a saved "light" preference never flashes dark first.
// Dark is the default and needs no script: it's already the base CSS.
// Also opens every visit at the top: the boot screen replays on each load, and
// a restored scroll position made the page appear mid-way (e.g. at "Sobre").
const THEME_SCRIPT =
  "try{if(localStorage.getItem('resume-theme')==='light'){document.documentElement.setAttribute('data-theme','light')}}catch(e){}" +
  "try{if('scrollRestoration' in history){history.scrollRestoration='manual'}}catch(e){}";

// The <html> document shared by every language. Each language is its own root
// layout so the page is served with the right lang attribute from the server.
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html
      lang={content[locale].ui.htmlLang}
      className={`${spaceGrotesk.variable} ${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/* Rendered inside a root layout, where <head> is the App Router way. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="relative min-h-full flex flex-col bg-bg text-fg font-body">
        <ThemeProvider>
          <MotionProvider>
            <LocaleProvider locale={locale}>
              <BootSequence />
              {children}
            </LocaleProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

export const shellFonts = { spaceGrotesk, manrope, jetbrainsMono };
