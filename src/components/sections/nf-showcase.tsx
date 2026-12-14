"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "@/i18n/locale-context";
import { reveal } from "@/lib/motion";

// Vitrine do Solidum NF: dois iframes com os componentes reais do sistema (rotas /vitrine/nf/*),
// sem banco e com dados fictícios. O celular avisa qual nota foi tocada; o computador a mostra.

const LARGURA_DESKTOP = 860; // largura em que a nota é desenhada antes de ser reduzida para caber
const CELULAR = { largura: 390, altura: 844, escala: 0.74 };
const NOTA_INICIAL = "demo-2";

type Mensagem = { tipo: string; id?: string; numero?: string; escuro?: boolean };

function temaEscuro() {
  return document.documentElement.getAttribute("data-theme") !== "light";
}

export function NfShowcase() {
  const { ui } = useContent();
  const t = ui.showcase;
  const celularRef = useRef<HTMLIFrameElement>(null);
  const desktopRef = useRef<HTMLIFrameElement>(null);
  const molduraRef = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.8);
  const [tema, setTema] = useState<"claro" | "escuro" | null>(null);
  const [notaAberta, setNotaAberta] = useState<string | null>(null);
  const janelaRef = useRef<HTMLDivElement>(null);

  // Tema: os iframes nascem no tema do site e acompanham a troca sem recarregar.
  useEffect(() => {
    const aplicar = () => {
      const escuro = temaEscuro();
      setTema((atual) => atual ?? (escuro ? "escuro" : "claro"));
      for (const f of [celularRef.current, desktopRef.current]) {
        f?.contentWindow?.postMessage({ tipo: "vitrine-tema", escuro }, window.location.origin);
      }
    };
    aplicar();
    const obs = new MutationObserver(aplicar);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // A nota é desenhada larga (como no computador) e reduzida para caber na moldura.
  useEffect(() => {
    const el = molduraRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setEscala(Math.min(1, e.contentRect.width / LARGURA_DESKTOP)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const abrirNoDesktop = useCallback((id: string) => {
    desktopRef.current?.contentWindow?.postMessage({ tipo: "vitrine-abrir-nota", id }, window.location.origin);
    // Acende a moldura do computador (sem remontar: remontar recarregaria o iframe).
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      janelaRef.current?.animate(
        [{ boxShadow: "0 0 0 3px var(--accent)" }, { boxShadow: "0 0 0 3px transparent" }],
        { duration: 1200, easing: "ease-out" },
      );
    }
    // Em tela estreita o computador fica embaixo do celular: leva a pessoa até ele.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      molduraRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  useEffect(() => {
    const ouvir = (e: MessageEvent<Mensagem>) => {
      if (e.origin !== window.location.origin || !e.data || typeof e.data.tipo !== "string") return;
      if (e.data.tipo === "vitrine-abrir-nota" && e.source === celularRef.current?.contentWindow && e.data.id) {
        abrirNoDesktop(e.data.id);
      }
      if (e.data.tipo === "vitrine-nota-mudou" && e.source === desktopRef.current?.contentWindow && e.data.numero) {
        setNotaAberta(e.data.numero);
      }
    };
    window.addEventListener("message", ouvir);
    return () => window.removeEventListener("message", ouvir);
  }, [abrirNoDesktop]);

  const sufixoTema = tema === "escuro" ? "&tema=escuro" : "";

  return (
    <motion.div variants={reveal} className="pt-10">
      <h3 className="font-display text-xl font-semibold tracking-tight text-fg">{t.title}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">{t.intro}</p>
      {t.interfaceLanguage && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-fg-muted">{t.interfaceLanguage}</p>}

      <div className="mt-8 flex flex-col items-center gap-10 lg:relative lg:-mx-16 lg:block lg:pb-6 lg:pr-[250px]">
        {/* Computador */}
        <figure className="order-2 w-full lg:order-none">
          <div ref={janelaRef} className="overflow-hidden rounded-xl border border-border bg-panel shadow-2xl shadow-black/20">
            <div className="flex h-9 items-center gap-3 border-b border-border px-4">
              <span aria-hidden className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-fg-muted/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-fg-muted/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-fg-muted/30" />
              </span>
              <span className="truncate text-xs text-fg-muted">
                Solidum NF{notaAberta ? ` / NF ${notaAberta}` : ""}
              </span>
            </div>
            <div ref={molduraRef} className="relative h-[420px] overflow-hidden bg-white sm:h-[520px] lg:h-[600px]">
              {tema && (
                <iframe
                  ref={desktopRef}
                  title={t.desktopFrame}
                  src={`/vitrine/nf/nota?n=${NOTA_INICIAL}${sufixoTema}`}
                  loading="lazy"
                  className="absolute left-0 top-0 origin-top-left border-0"
                  style={{ width: LARGURA_DESKTOP, height: `${100 / escala}%`, transform: `scale(${escala})` }}
                />
              )}
            </div>
          </div>
          <figcaption className="mt-3 text-sm text-fg-muted">{t.desktop}</figcaption>
        </figure>

        {/* Celular */}
        <figure className="order-1 shrink-0 lg:absolute lg:-bottom-6 lg:right-0 lg:order-none">
          <div
            className="relative overflow-hidden rounded-[46px] border-[10px] border-neutral-900 bg-neutral-900 shadow-2xl shadow-black/40 ring-1 ring-white/10"
            style={{ width: CELULAR.largura * CELULAR.escala + 20, height: CELULAR.altura * CELULAR.escala + 20 }}
          >
            {tema && (
              <iframe
                ref={celularRef}
                title={t.phoneFrame}
                src={`/vitrine/nf/celular?${sufixoTema.slice(1)}`}
                loading="lazy"
                className="absolute left-0 top-0 origin-top-left rounded-[36px] border-0"
                style={{ width: CELULAR.largura, height: CELULAR.altura, transform: `scale(${CELULAR.escala})` }}
              />
            )}
          </div>
          <figcaption className="mt-3 text-center text-sm text-fg-muted">{t.phone}</figcaption>
        </figure>
      </div>

      <p className="mt-6 text-xs text-fg-muted">{t.fictitious}</p>
    </motion.div>
  );
}
