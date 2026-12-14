'use client';
import { useCallback, useEffect, useRef } from 'react';
import { deslocamentoDaFolha, deveFecharFolha } from '@/vitrine/nf/lib/utils/arrastoFolha';

type EstiloFundo = Partial<Record<'opacity' | 'backgroundColor', string>>;

// Folha de baixo que fecha arrastando para baixo (celular): as folhas da obra (FolhaCelular), a folha "Mais" (SideRail) e a nota
// aberta (DanfeModal). Antes cada uma guardava o arrasto em estado do React e redesenhava a folha inteira a cada movimento do
// dedo; aqui a folha e o fundo são movidos direto no elemento, no máximo uma vez por quadro, e o React só entra ao soltar (fechar).
//
// Contrato com quem usa: o React continua dono do `transform` e da `transition` da folha parada (aberta/fechada). Durante o arrasto
// o hook desliga a transição e move a folha; ao soltar devolve a transição que havia e, se a folha não fecha, a põe de volta em
// `transformParada` (animado pela transição devolvida). Se fecha, chama `aoFechar` e o React escreve a posição de fechada, que
// parte de onde o dedo deixou a folha. O estilo inline do fundo é limpo ao soltar (volta ao que a classe/o React definem).
export function useArrastarParaFechar(opcoes: {
  painel: React.RefObject<HTMLElement | null>;
  /** Área que rola dentro da folha: o arrasto só começa com ela no topo (senão o dedo está rolando o conteúdo). */
  rolagem: React.RefObject<HTMLElement | null>;
  fundo?: React.RefObject<HTMLElement | null>;
  /** Estilo do fundo para um deslocamento (ex.: opacidade que clareia conforme a folha desce). */
  estiloFundo?: (dy: number) => EstiloFundo;
  /** Transform da folha parada e aberta, igual ao que o React escreve. '' quando o React não escreve transform. */
  transformParada?: string;
  /** Desligado (ex.: folha ainda entrando ou já saindo, ou tela de computador): o toque é ignorado. Função: lida a cada toque. */
  ativo?: boolean | (() => boolean);
  aoFechar: () => void;
}) {
  const atual = useRef(opcoes);
  atual.current = opcoes;
  const toque = useRef<{ y: number; t: number } | null>(null);
  const arrastando = useRef(false);
  const transicoes = useRef<{ painel: string; fundo: string } | null>(null);
  const quadro = useRef<number | null>(null);
  const dy = useRef(0);

  const desenhar = useCallback(() => {
    quadro.current = null;
    const { painel, fundo, estiloFundo } = atual.current;
    if (painel.current) painel.current.style.transform = `translateY(${dy.current}px)`;
    if (fundo?.current && estiloFundo) Object.assign(fundo.current.style, estiloFundo(dy.current));
  }, []);

  const soltar = useCallback((fechar: boolean) => {
    if (quadro.current !== null) { cancelAnimationFrame(quadro.current); quadro.current = null; }
    arrastando.current = false;
    const { painel, fundo, estiloFundo, transformParada = 'translateY(0px)', aoFechar } = atual.current;
    const salvas = transicoes.current;
    transicoes.current = null;
    if (painel.current && salvas) painel.current.style.transition = salvas.painel;
    if (fundo?.current) {
      if (salvas) fundo.current.style.transition = salvas.fundo;
      if (estiloFundo) for (const chave of Object.keys(estiloFundo(0)) as (keyof EstiloFundo)[]) fundo.current.style[chave] = '';
    }
    if (fechar) aoFechar();
    else if (painel.current) painel.current.style.transform = transformParada;
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent<HTMLElement>) => {
    const { ativo = true, rolagem } = atual.current;
    const ligado = typeof ativo === 'function' ? ativo() : ativo;
    toque.current = ligado && (rolagem.current?.scrollTop ?? 0) <= 0 ? { y: e.touches[0].clientY, t: performance.now() } : null;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent<HTMLElement>) => {
    const ini = toque.current;
    if (!ini) return;
    const desloc = deslocamentoDaFolha(e.touches[0].clientY - ini.y);
    if (!arrastando.current) {
      if (desloc <= 0) return;
      arrastando.current = true;
      const { painel, fundo } = atual.current;
      transicoes.current = { painel: painel.current?.style.transition ?? '', fundo: fundo?.current?.style.transition ?? '' };
      if (painel.current) painel.current.style.transition = 'none';
      if (fundo?.current) fundo.current.style.transition = 'none';
    }
    dy.current = desloc;
    if (quadro.current === null) quadro.current = requestAnimationFrame(desenhar);
  }, [desenhar]);

  const onTouchEnd = useCallback((e: React.TouchEvent<HTMLElement>) => {
    const ini = toque.current;
    toque.current = null;
    if (!ini || !arrastando.current) return;
    const desloc = deslocamentoDaFolha(e.changedTouches[0].clientY - ini.y);
    soltar(deveFecharFolha(desloc, performance.now() - ini.t));
  }, [soltar]);

  const onTouchCancel = useCallback(() => {
    toque.current = null;
    if (arrastando.current) soltar(false);
  }, [soltar]);

  useEffect(() => () => { if (quadro.current !== null) cancelAnimationFrame(quadro.current); }, []);

  return { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel };
}
