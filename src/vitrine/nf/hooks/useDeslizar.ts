'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { acaoAoSoltar, deslocamentoDaLinha, ehIntencaoHorizontal, type LadoDeslize } from '@/vitrine/nf/lib/utils/deslizar';
import { vibrar } from '@/vitrine/nf/lib/utils/haptico';

// Deslizar um cartão para o lado (celular). A rolagem vertical e o toque normal continuam funcionando: o gesto só "pega" depois que
// o movimento é claramente horizontal. Os botões do cartão seguem como o caminho principal; isto é um atalho.
export function useDeslizar({ podeDireita, podeEsquerda, aoDireita, aoEsquerda }: {
  podeDireita: boolean;
  podeEsquerda: boolean;
  aoDireita: () => void;
  aoEsquerda: () => void;
}) {
  const [deslocamento, setDeslocamento] = useState(0);
  const [solto, setSolto] = useState(true);
  const inicio = useRef<{ x: number; y: number; id: number } | null>(null);
  const pegou = useRef(false);
  const ultimoDx = useRef(0);
  // Passou do ponto de disparo? Vibra de leve ao cruzar (nos dois sentidos), para a pessoa sentir que soltar ali faz a ação.
  const [armado, setArmado] = useState(false);
  const armadoRef = useRef(false);
  // Quando o último deslize terminou: o "click" que o navegador dispara logo depois de soltar não pode abrir o cartão.
  const terminouEm = useRef(0);
  // O dedo manda mais eventos que a tela desenha (120 Hz em alguns aparelhos): o deslocamento vai para o estado no máximo uma vez
  // por quadro, e o cartão redesenha só o necessário.
  const quadro = useRef<number | null>(null);
  const pendente = useRef(0);
  const cancelarQuadro = useCallback(() => {
    if (quadro.current !== null) { cancelAnimationFrame(quadro.current); quadro.current = null; }
  }, []);
  useEffect(() => cancelarQuadro, [cancelarQuadro]);

  const aoPressionar = useCallback((e: React.PointerEvent<HTMLElement>) => {
    // Vitrine: o mouse também arrasta (quem vê o portfólio no computador não tem dedo). No NF o mouse fica de fora.
    if ((e.pointerType === 'mouse' && e.button !== 0) || (!podeDireita && !podeEsquerda)) return;
    inicio.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    pegou.current = false;
    ultimoDx.current = 0;
  }, [podeDireita, podeEsquerda]);

  const aoMover = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const ini = inicio.current;
    if (!ini) return;
    const dx = e.clientX - ini.x;
    const dy = e.clientY - ini.y;
    if (!pegou.current) {
      if (!ehIntencaoHorizontal(dx, dy)) return;
      pegou.current = true;
      setSolto(false);
      try { e.currentTarget.setPointerCapture(ini.id); } catch (err) { console.error('[useDeslizar] capturar:', err); }
    }
    ultimoDx.current = dx;
    pendente.current = deslocamentoDaLinha(dx, podeDireita, podeEsquerda);
    if (quadro.current === null) {
      quadro.current = requestAnimationFrame(() => { quadro.current = null; setDeslocamento(pendente.current); });
    }
    const agora = acaoAoSoltar(dx, podeDireita, podeEsquerda) !== null;
    if (agora !== armadoRef.current) {
      armadoRef.current = agora;
      setArmado(agora);
      if (agora) vibrar('toque');
    }
  }, [podeDireita, podeEsquerda]);

  const terminar = useCallback((cancelado: boolean) => {
    const tinha = pegou.current;
    const lado: LadoDeslize | null = tinha && !cancelado ? acaoAoSoltar(ultimoDx.current, podeDireita, podeEsquerda) : null;
    if (tinha) terminouEm.current = Date.now();
    cancelarQuadro();
    inicio.current = null;
    pegou.current = false;
    armadoRef.current = false;
    setArmado(false);
    setSolto(true);
    setDeslocamento(0);
    if (lado === 'direita') aoDireita();
    else if (lado === 'esquerda') aoEsquerda();
  }, [podeDireita, podeEsquerda, aoDireita, aoEsquerda, cancelarQuadro]);

  return {
    deslocamento,
    solto,
    armado,
    /** Um toque que terminou um deslize não deve abrir o que estava embaixo do dedo. */
    foiDeslize: () => pegou.current || Date.now() - terminouEm.current < 400,
    handlers: {
      onPointerDown: aoPressionar,
      onPointerMove: aoMover,
      onPointerUp: () => terminar(false),
      onPointerCancel: () => terminar(true),
    },
  };
}
