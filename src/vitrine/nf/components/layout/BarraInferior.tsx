'use client';
import React from 'react';
import { Building2, Home, Inbox, Menu, ScanLine, type LucideIcon } from 'lucide-react';
import { vibrar } from '@/vitrine/nf/lib/utils/haptico';

// Vitrine: mesma barra de baixo do Solidum NF (desenho, pílula, pulinho do ícone), sem login nem rotas.
// Só a aba "Obras" está ativa; tocar nas outras chama `aoTocar` (a vitrine avisa que aquela tela não está aqui).

interface Aba { id: string; rotulo: string; icone: LucideIcon }
const ABAS_ESQUERDA: Aba[] = [
  { id: 'inicio', rotulo: 'Início', icone: Home },
  { id: 'obras', rotulo: 'Obras', icone: Building2 },
];
const CENTRAL: Aba = { id: 'central', rotulo: 'Central', icone: Inbox };

const ITEM = 'relative flex-1 min-w-0 flex flex-col items-center justify-center gap-1 h-full text-[11px] active:opacity-70';

function IconeAba({ icone: Icone, ativa }: { icone: LucideIcon; ativa: boolean }) {
  return (
    <span className="relative inline-flex items-center justify-center w-14 h-8">
      {ativa && <span aria-hidden className="aba-pilula absolute inset-0 rounded-full bg-[var(--accent-soft)]" />}
      <Icone key={ativa ? 'ativa' : 'inativa'} className={`relative w-[22px] h-[22px] ${ativa ? 'aba-icone-ativo' : ''}`} strokeWidth={ativa ? 2.1 : 1.75} />
    </span>
  );
}

export default function BarraInferior({ ativa = 'obras', aoTocar }: { ativa?: string; aoTocar?: (rotulo: string) => void }) {
  const item = (aba: Aba) => {
    const eAtiva = aba.id === ativa;
    return (
      <button
        key={aba.id}
        type="button"
        aria-current={eAtiva ? 'page' : undefined}
        onClick={() => { vibrar('toque'); if (eAtiva) window.scrollTo({ top: 0, behavior: 'smooth' }); else aoTocar?.(aba.rotulo); }}
        className={`${ITEM} ${eAtiva ? 'font-semibold text-[var(--accent)]' : 'font-medium text-[var(--ink-faint)]'}`}
      >
        <IconeAba icone={aba.icone} ativa={eAtiva} />
        {aba.rotulo}
      </button>
    );
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="barra-inferior md:hidden fixed inset-x-0 bottom-0 z-[35] bg-[var(--surface)] backdrop-blur-xl border-t border-[var(--border)] shadow-[0_-4px_20px_rgba(16,24,64,0.06)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', backgroundColor: 'color-mix(in srgb, var(--surface) 90%, transparent)' }}
    >
      <div className="relative flex items-stretch h-[64px]">
        {ABAS_ESQUERDA.map(item)}
        <div className="flex-1 min-w-0 flex justify-center">
          <button
            type="button"
            onClick={() => { vibrar('toque'); aoTocar?.('Escanear'); }}
            aria-label="Escanear nota"
            className="botao-escanear -mt-6 w-[60px] h-[60px] rounded-full bg-[var(--accent)] text-[var(--accent-ink)] inline-flex items-center justify-center ring-4 ring-[var(--surface)] shadow-[0_8px_22px_rgba(54,84,246,0.4)] active:shadow-[0_3px_10px_rgba(54,84,246,0.35)]"
          >
            <ScanLine className="w-7 h-7" strokeWidth={2} />
          </button>
        </div>
        {item(CENTRAL)}
        <button
          type="button"
          onClick={() => { vibrar('toque'); aoTocar?.('Mais'); }}
          className={`${ITEM} font-medium text-[var(--ink-faint)]`}
        >
          <IconeAba icone={Menu} ativa={false} />
          Mais
        </button>
      </div>
    </nav>
  );
}
