import type { Metadata } from "next";
import { content, localePath, type Locale } from "@/i18n/content";

export const SITE_URL = "https://alvandradedev.vercel.app";

// Same metadata for both languages, each pointing at the other as an alternate.
export function siteMetadata(locale: Locale): Metadata {
  const { ui } = content[locale];
  const path = localePath[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title: ui.meta.title,
    description: ui.meta.description,
    alternates: {
      canonical: path,
      languages: { "pt-BR": localePath.pt, en: localePath.en, "x-default": localePath.pt },
    },
    openGraph: {
      type: "profile",
      url: path,
      siteName: "alv.dev",
      title: ui.meta.title,
      description: ui.meta.description,
      locale: ui.meta.ogLocale,
      alternateLocale: locale === "pt" ? content.en.ui.meta.ogLocale : content.pt.ui.meta.ogLocale,
    },
    twitter: {
      card: "summary_large_image",
      title: ui.meta.title,
      description: ui.meta.description,
    },
  };
}
