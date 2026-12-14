import React from 'react';
import { Building2, Home, Inbox, Menu, ScanLine, type LucideIcon } from 'lucide-react';

// Vitrine: mesmo desenho da barra de baixo do Solidum NF (pílula da aba ativa, botão de escanear
// saltado), só como imagem: sem rotas e sem toque. Fica no fluxo da página (não fixa) e traz o
// indicador de início do iPhone embaixo, para a moldura parecer um celular de verdade.

interface Aba { id: string; rotulo: string; icone: LucideIcon }
const ESQUERDA: Aba[] = [
  { id: 'inicio', rotulo: 'Início', icone: Home },
  { id: 'obras', rotulo: 'Obras', icone: Building2 },
];
const DIREITA: Aba[] = [
  { id: 'central', rotulo: 'Central', icone: Inbox },
  { id: 'mais', rotulo: 'Mais', icone: Menu },
];

const ITEM = 'relative flex-1 min-w-0 flex flex-col items-center justify-center gap-1 h-full text-[11px]';

function Item({ aba, ativa }: { aba: Aba; ativa: boolean }) {
  const Icone = aba.icone;
  return (
    <span className={`${ITEM} ${ativa ? 'font-semibold text-[var(--accent)]' : 'font-medium text-[var(--ink-faint)]'}`}>
      <span className="relative inline-flex items-center justify-center w-14 h-8">
        {ativa && <span aria-hidden className="absolute inset-0 rounded-full bg-[var(--accent-soft)]" />}
        <Icone className="relative w-[22px] h-[22px]" strokeWidth={ativa ? 2.1 : 1.75} />
      </span>
      {aba.rotulo}
    </span>
  );
}

export default function BarraInferior({ ativa = 'inicio' }: { ativa?: string }) {
  return (
    <nav
      aria-hidden
      className="relative z-10 shrink-0 border-t border-[var(--border)] shadow-[0_-4px_20px_rgba(16,24,64,0.06)]"
      style={{ backgroundColor: 'color-mix(in srgb, var(--surface) 94%, transparent)' }}
    >
      <div className="relative flex items-stretch h-[64px]">
        {ESQUERDA.map(a => <Item key={a.id} aba={a} ativa={a.id === ativa} />)}
        <span className="flex-1 min-w-0 flex justify-center">
          <span className="-mt-6 w-[60px] h-[60px] rounded-full bg-[var(--accent)] text-[var(--accent-ink)] inline-flex items-center justify-center ring-4 ring-[var(--surface)] shadow-[0_8px_22px_rgba(54,84,246,0.4)]">
            <ScanLine className="w-7 h-7" strokeWidth={2} />
          </span>
        </span>
        {DIREITA.map(a => <Item key={a.id} aba={a} ativa={a.id === ativa} />)}
      </div>
      <div className="h-[30px] flex items-start justify-center pt-[14px]">
        <span className="block w-[134px] h-[5px] rounded-full bg-[var(--ink)] opacity-90" />
      </div>
    </nav>
  );
}
