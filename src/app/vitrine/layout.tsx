import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./vitrine.css";

// Layout raiz separado: as páginas da vitrine rodam os componentes do Solidum NF dentro de um
// <iframe> no portfólio, com o CSS e as fontes do próprio sistema, sem herdar nada do site.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  title: "Solidum NF (demonstração)",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Tema vem pela URL (?tema=escuro) antes da pintura, para o iframe não piscar claro.
const TEMA_SCRIPT = `try{if(new URLSearchParams(location.search).get('tema')==='escuro')document.documentElement.classList.add('dark')}catch(e){}`;

export default function VitrineLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${poppins.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
