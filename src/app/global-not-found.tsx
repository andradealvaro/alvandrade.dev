import type { Metadata } from "next";
import Link from "next/link";
import { shellFonts } from "@/components/root-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — alv.dev",
  robots: { index: false },
};

// Served for any address that matches no page, in both languages at once
// because there is no way to know which one the visitor wanted.
export default function GlobalNotFound() {
  const { spaceGrotesk, manrope, jetbrainsMono } = shellFonts;
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col items-center justify-center gap-4 bg-bg px-6 text-center font-body text-fg">
        <p className="font-mono text-sm text-fg-muted">
          <span className="text-accent">$</span> cd ./essa-pagina
        </p>
        <h1 className="font-display text-4xl font-bold">404</h1>
        <p className="text-sm text-fg-muted">
          Página não encontrada. <span lang="en">Page not found.</span>
        </p>
        <nav className="mt-2 flex gap-4 font-mono text-sm">
          <Link href="/" className="text-accent hover:underline">
            Voltar ao início
          </Link>
          <Link href="/en" lang="en" className="text-accent hover:underline">
            Back to home
          </Link>
        </nav>
      </body>
    </html>
  );
}
