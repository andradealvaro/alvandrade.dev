'use client';
import React, { useEffect, useRef, useState } from 'react';
import { travarRolagem } from '@/vitrine/nf/lib/utils/travaRolagem';
import { useFocoTrapado } from '@/vitrine/nf/hooks/useFocoTrapado';
import { useArrastarParaFechar } from '@/vitrine/nf/hooks/useArrastarParaFechar';
import { opacidadeDoFundo } from '@/vitrine/nf/lib/utils/arrastoFolha';

// Folha que sobe de baixo (celular), no mesmo comportamento da folha "Mais" (SideRail.tsx): entra com a curva do sistema, o
// fundo escurece junto, segue o dedo quando arrastada para baixo (com a rolagem interna no topo) e fecha passando de 110 px ou
// num puxão rápido (useArrastarParaFechar, sem redesenhar a folha a cada movimento); Esc e toque no fundo também fecham. A saída é
// animada aqui mesmo (fica montada ~280 ms depois de fechar). Curvas do sistema de movimento (globals.css).
// Usada pelas folhas da tela da obra no celular (filtros, ordem, menu "...", detalhes de uma etapa).

export default function FolhaCelular({ aberta, aoFechar, titulo, acaoTopo, rodape, children, rotulo }: {
  aberta: boolean;
  aoFechar: () => void;
  /** Título grande à esquerda do topo. Sem título, só o puxador. */
  titulo?: React.ReactNode;
  /** Ação de texto à direita do título (ex.: "Limpar"). */
  acaoTopo?: React.ReactNode;
  /** Fica fixo embaixo (botão principal); só o meio rola. */
  rodape?: React.ReactNode;
  children: React.ReactNode;
  /** Nome para o leitor de tela quando o título não é texto simples. */
  rotulo?: string;
}) {
  const [montada, setMontada] = useState(aberta);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    if (aberta) {
      setMontada(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setVisivel(true)));
      return () => cancelAnimationFrame(id);
    }
    setVisivel(false);
    const id = window.setTimeout(() => setMontada(false), 300);
    return () => window.clearTimeout(id);
  }, [aberta]);

  if (!montada) return null;
  return (
    <PainelFolha visivel={visivel} aoFechar={aoFechar} titulo={titulo} acaoTopo={acaoTopo} rodape={rodape} rotulo={rotulo}>
      {children}
    </PainelFolha>
  );
}

function PainelFolha({ visivel, aoFechar, titulo, acaoTopo, rodape, children, rotulo }: {
  visivel: boolean;
  aoFechar: () => void;
  titulo?: React.ReactNode;
  acaoTopo?: React.ReactNode;
  rodape?: React.ReactNode;
  children: React.ReactNode;
  rotulo?: string;
}) {
  const painel = useRef<HTMLDivElement>(null);
  const rolagem = useRef<HTMLDivElement>(null);
  const fundo = useRef<HTMLDivElement>(null);
  useFocoTrapado(painel);
  // Ref: quem usa costuma passar uma função nova a cada render, e travar/soltar a rolagem de novo a cada render faria a página pular.
  const fecharRef = useRef(aoFechar);
  fecharRef.current = aoFechar;

  useEffect(() => {
    const soltar = travarRolagem();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') fecharRef.current(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); soltar(); };
  }, []);

  const gesto = useArrastarParaFechar({
    painel, rolagem, fundo,
    ativo: visivel,
    aoFechar: () => fecharRef.current(),
    estiloFundo: dy => ({ opacity: String(opacidadeDoFundo(dy, 380, 0.15)) }),
  });

  return (
    <div className="fixed inset-0 z-[95] print:hidden" role="presentation">
      <div
        ref={fundo}
        aria-hidden
        onClick={aoFechar}
        className="absolute inset-0 bg-[rgba(9,12,24,0.45)]"
        style={{ opacity: visivel ? 1 : 0, transition: `opacity ${visivel ? 320 : 240}ms var(--ease-out)` }}
      />
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-label={rotulo ?? (typeof titulo === 'string' ? titulo : undefined)}
        className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-[28px] bg-[var(--surface)] shadow-[0_-12px_40px_rgba(0,0,0,0.22)] outline-none"
        style={{
          maxHeight: 'calc(100% - 48px - env(safe-area-inset-top))',
          transform: visivel ? 'translateY(0px)' : 'translateY(calc(100% + 24px))',
          transition: `transform ${visivel ? 420 : 260}ms ${visivel ? 'var(--ease-out)' : 'var(--ease-saida)'}`,
        }}
        {...gesto}
      >
        <div className="shrink-0">
          <div className="pt-2.5 pb-1 flex justify-center" aria-hidden>
            <span className="w-10 h-1.5 rounded-full bg-[var(--border)]" />
          </div>
          {(titulo || acaoTopo) && (
            <div className="flex items-center justify-between gap-3 px-5 pt-2 pb-1">
              {titulo && <h2 className="font-display text-[20px] font-bold tracking-[-0.3px] text-[var(--ink)]">{titulo}</h2>}
              {acaoTopo}
            </div>
          )}
        </div>
        <div ref={rolagem} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
        {rodape && <div className="shrink-0 px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]">{rodape}</div>}
        {!rodape && <div className="shrink-0 h-[calc(12px+env(safe-area-inset-bottom))]" aria-hidden />}
      </div>
    </div>
  );
}
