"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { useContent } from "@/i18n/locale-context";
import { reveal } from "@/lib/motion";

// Prévia do Solidum NF: a tela inicial do computador e a do celular, desenhadas no tamanho real
// (rotas /vitrine/nf/*, sem banco, dados fictícios) e reduzidas por inteiro para caber nas molduras.
// São imagens vivas: sem rolagem nem toque dentro delas; só o tema acompanha o do site.

const COMPUTADOR = { largura: 1280, altura: 700 };
// Em tela estreita a janela do computador é mais alta, para ficar na altura do celular ao lado.
// As mesmas medidas estão na classe PROPORCAO, que vale antes de o navegador medir a tela.
const COMPUTADOR_ESTREITO = { largura: 900, altura: 890 };
const PROPORCAO = "aspect-[900/890] md:aspect-[1280/700]";
const CELULAR = { largura: 390, altura: 844 };

const LARGA = "(min-width: 48rem)";

function useTelaLarga() {
  return useSyncExternalStore(
    (avisar) => {
      const mq = window.matchMedia(LARGA);
      mq.addEventListener("change", avisar);
      return () => mq.removeEventListener("change", avisar);
    },
    () => window.matchMedia(LARGA).matches,
    () => true,
  );
}

function temaEscuro() {
  return document.documentElement.getAttribute("data-theme") !== "light";
}

function avisarTema(tela: HTMLIFrameElement) {
  tela.contentWindow?.postMessage({ tipo: "vitrine-tema", escuro: temaEscuro() }, window.location.origin);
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
  const computador = useTelaLarga() ? COMPUTADOR : COMPUTADOR_ESTREITO;

  // As telas nascem no tema do site e acompanham a troca sem recarregar.
  useEffect(() => {
    const aplicar = () => {
      setTema((atual) => atual ?? (temaEscuro() ? "escuro" : "claro"));
      palcoRef.current?.querySelectorAll("iframe").forEach(avisarTema);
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
          {tema && <Tela src={`/vitrine/nf/computador${query}`} {...computador} />}
          {!tema && <div className={PROPORCAO} />}
        </div>

        {/* Celular: à direita, por cima do canto do computador */}
        <div className="@container absolute bottom-0 right-2.5 w-[44%] md:right-0 md:w-[25%]">
          {/* botões laterais */}
          <span aria-hidden className="absolute -left-[2px] top-[18%] h-[6%] w-[3px] rounded-l-sm bg-neutral-700" />
          <span aria-hidden className="absolute -left-[2px] top-[27%] h-[10%] w-[3px] rounded-l-sm bg-neutral-700" />
          <span aria-hidden className="absolute -right-[2px] top-[24%] h-[13%] w-[3px] rounded-r-sm bg-neutral-700" />
          {/* A moldura é um aro desenhado por cima, e a tela termina embaixo dele. Se as duas
              acabassem na mesma curva, a tela clara vazaria um pontilhado branco nos cantos. */}
          <div className="relative rounded-[17cqw] bg-neutral-900 p-[calc(3.2cqw-1px)] shadow-2xl shadow-black/50 dark:ring-1 dark:ring-white/10">
            <div className="overflow-hidden rounded-[12.5cqw]">
              {tema && <Tela src={`/vitrine/nf/celular${query}`} {...CELULAR} />}
              {!tema && <div style={{ aspectRatio: `${CELULAR.largura} / ${CELULAR.altura}` }} />}
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 rounded-[17cqw] border-[3.2cqw] border-neutral-900"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
