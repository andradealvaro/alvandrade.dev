"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "@/i18n/locale-context";
import { reveal } from "@/lib/motion";

// Prévia do Solidum NF: a tela inicial do computador e a do celular, desenhadas no tamanho real
// (rotas /vitrine/nf/*, sem banco, dados fictícios) e reduzidas por inteiro para caber nas molduras.
// São imagens vivas: sem rolagem nem toque dentro delas; só o tema acompanha o do site.

const COMPUTADOR = { largura: 1280, altura: 700 };
const CELULAR = { largura: 390, altura: 844 };

function temaEscuro() {
  return document.documentElement.getAttribute("data-theme") !== "light";
}

/** Desenha a página do iframe no tamanho nativo e a reduz para a largura disponível. */
function Tela({ src, largura, altura }: { src: string; largura: number; altura: number }) {
  const caixaRef = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState<number | null>(null);

  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setEscala(e.contentRect.width / largura));
    ro.observe(el);
    return () => ro.disconnect();
  }, [largura]);

  return (
    <div ref={caixaRef} className="relative w-full overflow-hidden" style={{ aspectRatio: `${largura} / ${altura}` }}>
      {escala !== null && (
        <iframe
          src={src}
          title=""
          aria-hidden
          tabIndex={-1}
          loading="lazy"
          scrolling="no"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: largura, height: altura, transform: `scale(${escala})` }}
        />
      )}
    </div>
  );
}

export function NfShowcase() {
  const { ui } = useContent();
  const t = ui.showcase;
  const palcoRef = useRef<HTMLDivElement>(null);
  const [tema, setTema] = useState<"claro" | "escuro" | null>(null);

  // As telas nascem no tema do site e acompanham a troca sem recarregar.
  useEffect(() => {
    const aplicar = () => {
      const escuro = temaEscuro();
      setTema((atual) => atual ?? (escuro ? "escuro" : "claro"));
      palcoRef.current?.querySelectorAll("iframe").forEach((f) =>
        f.contentWindow?.postMessage({ tipo: "vitrine-tema", escuro }, window.location.origin),
      );
    };
    aplicar();
    const obs = new MutationObserver(aplicar);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  const query = tema === "escuro" ? "?tema=escuro" : "";

  return (
    <motion.div variants={reveal} className="pt-12">
      <h3 className="font-display text-xl font-semibold tracking-tight text-fg">
        {t.title}
        <span aria-hidden className="text-accent">*</span>
      </h3>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-fg-muted">
        <span aria-hidden className="text-accent">* </span>
        {t.disclaimer}
      </p>

      <div ref={palcoRef} role="img" aria-label={t.label} className="relative mt-10 pb-4 md:pb-12 lg:-mx-16">
        {/* Computador */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-panel shadow-2xl shadow-black/25 md:w-[82%]">
          <div className="flex h-8 items-center gap-3 border-b border-border px-3.5">
            <span aria-hidden className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
            </span>
            <span className="mx-auto -translate-x-6 rounded-md bg-fg-muted/10 px-4 py-0.5 text-[11px] sm:px-8 text-fg-muted">
              Solidum NF
            </span>
          </div>
          {tema && <Tela src={`/vitrine/nf/computador${query}`} {...COMPUTADOR} />}
          {!tema && <div style={{ aspectRatio: `${COMPUTADOR.largura} / ${COMPUTADOR.altura}` }} />}
        </div>

        {/* Celular: à direita, por cima do canto do computador */}
        <div className="@container relative -mt-12 ml-auto mr-3 w-[44%] max-w-[230px] sm:-mt-32 md:absolute md:bottom-0 md:right-0 md:mr-0 md:mt-0 md:w-[25%] md:max-w-none">
          {/* botões laterais */}
          <span aria-hidden className="absolute -left-[2px] top-[18%] h-[6%] w-[3px] rounded-l-sm bg-neutral-700" />
          <span aria-hidden className="absolute -left-[2px] top-[27%] h-[10%] w-[3px] rounded-l-sm bg-neutral-700" />
          <span aria-hidden className="absolute -right-[2px] top-[24%] h-[13%] w-[3px] rounded-r-sm bg-neutral-700" />
          <div className="relative rounded-[17cqw] bg-neutral-900 p-[3.2cqw] shadow-2xl shadow-black/50 ring-1 ring-neutral-900 dark:ring-white/10">
            {/* Fundo e aro na cor da moldura: com fundo claro, um fio branco vazava nas curvas. */}
            <div className="relative isolate overflow-hidden rounded-[14cqw] bg-neutral-900">
              {tema && <Tela src={`/vitrine/nf/celular${query}`} {...CELULAR} />}
              {!tema && <div style={{ aspectRatio: `${CELULAR.largura} / ${CELULAR.altura}` }} />}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-[14cqw] shadow-[inset_0_0_0_1.5px_#171717]"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
