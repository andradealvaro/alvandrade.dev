"use client";

import { createContext, useContext, type ReactNode } from "react";
import { content, type Content, type Locale } from "./content";

const LocaleContext = createContext<Content>(content.pt);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={content[locale]}>{children}</LocaleContext.Provider>;
}

export function useContent(): Content {
  return useContext(LocaleContext);
}
