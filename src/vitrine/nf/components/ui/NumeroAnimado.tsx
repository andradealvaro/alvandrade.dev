'use client';
import React, { useEffect, useRef, useState } from 'react';

// Número que "conta" até o valor ao aparecer ou mudar (2026-10-22, acabamento visual). Curto
// (~700ms), curva que desacelera no fim, e parte do número que está NA TELA quando o valor muda
// (ex.: 43 → 42 depois de aprovar uma nota anda só 1 casa; mudar no meio da contagem não dá salto).
// Começa em 0 no servidor e no 1º render do cliente (iguais, sem erro de hidratação) e conta até o
// valor — sem o "pisca" de mostrar o valor final, voltar a 0 e contar. Sem animação pra quem pede
// "reduzir movimento" no sistema. Formata em pt-BR (separador de milhar).
const DURACAO_MS = 700;

export default function NumeroAnimado({ valor, className }: { valor: number; className?: string }) {
  const [exibido, setExibido] = useState(0);
  const naTela = useRef(0);

  useEffect(() => {
    const inicio = naTela.current;
    const reduzir = typeof document !== 'undefined' && document.documentElement.classList.contains('reduzir-movimento');
    if (reduzir || inicio === valor) { naTela.current = valor; setExibido(valor); return; }

    let raf = 0;
    const t0 = performance.now();
    const passo = (agora: number) => {
      const p = Math.min(1, (agora - t0) / DURACAO_MS);
      const suave = 1 - Math.pow(1 - p, 3); // ease-out cúbico
      naTela.current = Math.round(inicio + (valor - inicio) * suave);
      setExibido(naTela.current);
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [valor]);

  return <span className={className}>{exibido.toLocaleString('pt-BR')}</span>;
}
