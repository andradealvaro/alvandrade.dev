'use client';
import React, { useEffect, useRef, useState } from 'react';
import { areaVisivel, balaoParaCima } from '@/vitrine/nf/lib/utils/balao';

interface TooltipProps {
  titulo: string;
  descricao?: React.ReactNode;
  children: React.ReactNode;
  /** Alinhamento horizontal do balão em relação ao gatilho — 'right' encosta a ponta direita nele
   * (usado nos ícones mais à direita da header, que senão vazariam pra fora da tela). */
  align?: 'center' | 'right' | 'left';
  /** Classes extras no wrapper (ex.: `absolute -bottom-1 -right-1` quando o gatilho precisa ficar
   * posicionado dentro de um container `relative` — mover o `absolute` pro wrapper em vez de deixar
   * no filho, senão o wrapper (inline-flex) colapsa pra 0x0 e vira ele mesmo o novo ponto de
   * referência do posicionamento, quebrando o offset original). */
  className?: string;
  /** 'baixo' (padrão): balão abaixo do gatilho. 'direita': ao lado, centralizado verticalmente —
   * usado nos ícones da barra lateral colapsada, onde abaixo cairia em cima do próximo ícone. */
  lado?: 'baixo' | 'direita';
  /** Não mostra o balão (o wrapper continua no DOM — útil quando o gatilho só precisa de tooltip
   * em um estado, ex.: barra lateral colapsada, sem trocar a estrutura e causar "pulo" de layout). */
  desativado?: boolean;
}

// Tooltip rico (título + descrição) reutilizado nos ícones da header — pedido explícito de UX
// pra melhorar "discoverability" pra usuários com pouca familiaridade com o sistema, sem mexer em
// nenhuma regra de negócio. Aparece tanto no hover quanto no foco por teclado (onFocus/onBlur),
// pra não deixar a navegação por Tab sem explicação nenhuma.
export default function Tooltip({ titulo, descricao, children, align = 'center', className = '', lado = 'baixo', desativado = false }: TooltipProps) {
  const [visivel, setVisivel] = useState(false);
  // lado='direita': coordenadas (viewport) do balão, calculadas quando ele aparece — ver o balão abaixo.
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const raiz = useRef<HTMLSpanElement>(null);
  const balao = useRef<HTMLSpanElement>(null);
  const [acima, setAcima] = useState(false);
  function mostrar() {
    if (lado === 'direita' && raiz.current) {
      const r = raiz.current.getBoundingClientRect();
      setPos({ top: r.top + r.height / 2, left: r.right + 12 });
    } else if (raiz.current && balao.current) {
      const r = raiz.current.getBoundingClientRect();
      setAcima(balaoParaCima({ gatilhoTopo: r.top, gatilhoBase: r.bottom, alturaBalao: balao.current.offsetHeight, ...areaVisivel(raiz.current) }));
    }
    setVisivel(true);
  }
  // 'absolute'/'fixed'/'sticky' em className já servem de contexto de posicionamento sozinhos —
  // não soma com 'relative' aqui: as duas classes de position mexeriam na MESMA propriedade CSS e
  // o Tailwind decide qual vale pela ordem interna do stylesheet (não pela ordem no className), o
  // que silenciosamente ignorava o 'absolute' do chamador e colapsava o wrapper pra 0x0 (bug real,
  // achado ao converter o botão de "Alterar foto" em /conta pra Tooltip).
  const posicionado = /\b(absolute|fixed|sticky)\b/.test(className);

  // O balão fica sempre no DOM (só opacity-0 quando escondido) e é absolute em relação ao gatilho —
  // se o mouse fica parado e a página rola por baixo dele (scroll do teclado/trackpad não dispara
  // mouseleave), o balão "gruda" na posição do gatilho na tela e passa a sobrepor o conteúdo que
  // rolou até ali por baixo, especialmente visível em ícones do cabeçalho fixo/sticky (bug real
  // relatado pelo usuário 2026-08-25). Fecha no primeiro scroll enquanto estiver visível.
  useEffect(() => {
    if (!visivel) return;
    const fechar = () => setVisivel(false);
    window.addEventListener('scroll', fechar, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', fechar, { capture: true });
  }, [visivel]);

  return (
    <span
      ref={raiz}
      className={`inline-flex ${posicionado ? '' : 'relative'} ${className}`}
      onMouseEnter={mostrar}
      onMouseLeave={() => setVisivel(false)}
      // Ao clicar o gatilho (abrir um menu, por ex.) o balão some — senão ficava por cima do
      // menu recém-aberto até o mouse sair.
      onMouseDown={() => setVisivel(false)}
      // Só foco por teclado (:focus-visible): o foco que o clique do mouse dá ao botão reabria o
      // balão por cima do menu recém-aberto, desfazendo o onMouseDown acima.
      onFocus={e => { if ((e.target as HTMLElement).matches?.(':focus-visible')) mostrar(); }}
      onBlur={() => setVisivel(false)}
    >
      {children}
      {!desativado && <span
        ref={balao}
        role="tooltip"
        style={lado === 'direita' && pos ? { top: pos.top, left: pos.left } : undefined}
        // No celular, escondido ele sai do layout: mesmo invisível, o balão passava da borda e criava rolagem lateral.
        className={`pointer-events-none ${visivel ? '' : 'max-md:hidden'} ${lado === 'direita' ? 'fixed' : 'absolute'} z-50 w-max max-w-[220px] normal-case rounded-lg bg-slate-900/95 dark:bg-slate-950 px-3 py-2 shadow-lg ring-1 ring-black/5 transition-all duration-150 ease-out ${
          lado === 'direita'
            ? `origin-left ${visivel ? 'opacity-100 scale-100 -translate-y-1/2' : 'opacity-0 scale-95 -translate-y-1/2'}`
            : `${acima ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top'} ${align === 'right' ? 'right-0' : align === 'left' ? 'left-0' : 'left-1/2 -translate-x-1/2'} ${visivel ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-0.5'}`
        }`}
      >
        <p className="text-xs font-semibold text-white leading-tight">{titulo}</p>
        {/* div (não p): descricao é ReactNode e pode conter lista — <ul> dentro de <p> quebra a hidratação. */}
        {descricao && <div className="text-[11px] text-slate-300 leading-snug mt-0.5">{descricao}</div>}
      </span>}
    </span>
  );
}
