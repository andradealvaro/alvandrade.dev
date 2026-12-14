'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Check, Clock, Minus, RotateCcw, User, Calendar, Send } from 'lucide-react';
import FolhaCelular from '@/vitrine/nf/components/ui/FolhaCelular';
import { formatDateTime } from '@/vitrine/nf/lib/utils/formatacao';
import type { EstadoEtapa, EtapaTrilho } from '@/vitrine/nf/lib/utils/obraCelular';
import type { TomBarra } from '@/vitrine/nf/lib/utils/barrasEtapas';

// Trilho de etapas do cartão de nota no celular (Figma "Obra no celular v3"): Adm. → Eng. → Escrit., com a etapa feita em verde,
// a atual marcada em azul e as seguintes apagadas; a ligação entre duas etapas fica verde quando a da esquerda já foi feita.
// Cada etapa é um botão: a que a pessoa pode aprovar abre a janela de aprovação; as outras abrem uma folha com quem fez e quando
// (no computador isso aparece passando o mouse, que o celular não tem).

const TEXTO_ESTADO: Record<EstadoEtapa, string> = { feita: 'feita', atual: 'aguardando', pendente: 'ainda não chegou', fora: 'não se aplica' };

function MarcaEtapa({ estado }: { estado: EstadoEtapa }) {
  // Pulinho só quando a etapa acaba de virar "feita" na frente da pessoa (aprovou agora), não ao abrir a tela.
  const anterior = useRef(estado);
  const [pulo, setPulo] = useState(false);
  useEffect(() => {
    if (anterior.current !== 'feita' && estado === 'feita') setPulo(true);
    anterior.current = estado;
  }, [estado]);
  return (
    <span
      className={`etapa-marca ${pulo ? 'etapa-pulo' : ''}`}
      data-estado={estado}
      onAnimationEnd={() => setPulo(false)}
      aria-hidden
    >
      {estado === 'feita' && <Check className="w-2.5 h-2.5" strokeWidth={3.5} />}
      {estado === 'fora' && <Minus className="w-2.5 h-2.5" strokeWidth={3} />}
    </span>
  );
}

export function TrilhoEtapas({ etapas, aoTocar }: { etapas: EtapaTrilho[]; aoTocar: (e: EtapaTrilho) => void }) {
  return (
    <ul className="flex items-center min-w-0" aria-label="Etapas da nota">
      {etapas.map((e, i) => (
        <li key={e.campo} className="flex items-center min-w-0">
          {i > 0 && <span className="etapa-ligacao" data-feita={etapas[i - 1].estado === 'feita'} aria-hidden />}
          <button
            type="button"
            onClick={() => aoTocar(e)}
            aria-label={`${e.nome}: ${TEXTO_ESTADO[e.estado]}`}
            className="flex items-center gap-[5px] py-2 -my-2 px-0.5 -mx-0.5 rounded-md"
          >
            <MarcaEtapa estado={e.estado} />
            <span className={`text-[12.5px] leading-4 whitespace-nowrap ${
              e.estado === 'atual' ? 'font-semibold text-[var(--ink)]'
                : e.estado === 'feita' ? 'text-[var(--ink-muted)]'
                  : 'text-[var(--ink-faint)]'
            }`}
            >
              {e.rotulo}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// Barras de etapa (Figma "Cartão da nota com as etapas à vista"): uma barra colorida por etapa, o nome e embaixo quem aprovou e
// quando, ou o que falta. Cada barra é um botão, como no trilho antigo (a que a pessoa pode aprovar abre a janela de aprovação).
const COR_BARRA: Record<TomBarra, string> = {
  feita: 'bg-[#10B981]', atual: 'bg-[var(--accent)]', pendente: 'bg-[#DADEE6] dark:bg-[#3A4559]',
  alerta: 'bg-[#B45309]', vencida: 'bg-[#C8283C]', fora: 'bg-[var(--border)]',
};
const COR_TEXTO: Record<TomBarra, string> = {
  feita: 'text-[#0E8F63] dark:text-[#34D399]', atual: 'text-[var(--accent)]', pendente: 'text-[var(--ink-faint)]',
  alerta: 'text-[#B45309] dark:text-[#F59E0B]', vencida: 'text-[var(--danger-ink)]', fora: 'text-[var(--ink-faint)]',
};

export function BarrasEtapas({ etapas, tons, apoios, aoTocar }: {
  etapas: EtapaTrilho[];
  tons: TomBarra[];
  apoios: string[];
  aoTocar: (e: EtapaTrilho) => void;
}) {
  return (
    <ul className="grid gap-2 min-w-0" style={{ gridTemplateColumns: `repeat(${etapas.length}, minmax(0, 1fr))` }} aria-label="Etapas da nota">
      {etapas.map((e, i) => (
        <li key={e.campo} className="min-w-0">
          <button
            type="button"
            onClick={() => aoTocar(e)}
            aria-label={`${e.nome}: ${TEXTO_ESTADO[e.estado]}${apoios[i] ? `, ${apoios[i]}` : ''}`}
            className="block w-full min-w-0 text-left py-1.5 -my-1.5 rounded-md"
          >
            <span className={`block h-1 rounded-full transition-colors duration-300 ${COR_BARRA[tons[i]]}`} aria-hidden />
            <span className={`mt-1.5 flex items-center gap-1 text-[13px] leading-4 font-semibold ${COR_TEXTO[tons[i]]}`}>
              {tons[i] === 'feita' && <Check className="w-3 h-3 shrink-0" strokeWidth={3} aria-hidden />}
              <span className="truncate">{e.nome === 'Adm. de Obras' ? 'Obra' : e.nome}</span>
            </span>
            <span className="block truncate text-[12px] leading-[16px] text-[var(--ink-muted)]">{apoios[i]}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export interface DetalhesEtapa {
  responsavel?: string | null;
  data?: string | null;
  comoEnviada?: string | null;
  /** Quem a etapa espera ("Adm. de Obras", "Suprimentos"...). */
  aguardando: string;
  podeAlterar: boolean;
  podeDesfazer: boolean;
}

/** `etapa`/`detalhes` continuam preenchidos depois de fechar (quem usa só troca `aberta`), para a folha descer com o conteúdo. */
export function FolhaEtapa({ aberta, etapa, detalhes, aoFechar, aoAprovar, aoDesfazer }: {
  aberta: boolean;
  etapa: EtapaTrilho | null;
  detalhes: DetalhesEtapa | null;
  aoFechar: () => void;
  aoAprovar: () => void;
  aoDesfazer: () => void;
}) {
  const e = etapa;
  const d = detalhes;
  const feita = e?.estado === 'feita';
  const fora = e?.estado === 'fora';

  return (
    <FolhaCelular
      aberta={aberta && !!etapa}
      aoFechar={aoFechar}
      titulo={e?.nome}
      rodape={e && d && ((feita && d.podeDesfazer) || (!feita && !fora && d.podeAlterar)) ? (
        feita ? (
          <button type="button" onClick={aoDesfazer} className="w-full h-[52px] rounded-2xl bg-[var(--danger-bg)] text-[var(--danger-ink)] text-[16px] font-semibold inline-flex items-center justify-center gap-2">
            <RotateCcw className="w-[18px] h-[18px]" strokeWidth={2} /> Desfazer aprovação
          </button>
        ) : (
          <button type="button" onClick={aoAprovar} className="w-full h-[52px] rounded-2xl bg-[var(--accent)] text-white text-[16px] font-semibold inline-flex items-center justify-center gap-2">
            <Check className="w-[18px] h-[18px]" strokeWidth={2.5} /> Aprovar {e.nome}
          </button>
        )
      ) : undefined}
    >
      {e && d && (
        <div className="px-5 pt-3 pb-2">
          <div className="flex items-center gap-3.5">
            <span className={`w-11 h-11 rounded-full shrink-0 inline-flex items-center justify-center ${
              feita ? 'bg-[#10B981] text-white' : fora ? 'bg-[var(--bg)] text-[var(--ink-faint)]' : 'bg-[var(--accent-soft)] text-[var(--accent)]'
            }`}
            >
              {feita ? <Check className="w-5 h-5" strokeWidth={3} /> : fora ? <Minus className="w-5 h-5" strokeWidth={2.5} /> : <Clock className="w-5 h-5" strokeWidth={2} />}
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold text-[var(--ink)]">
                {feita ? 'Aprovada' : fora ? 'Não se aplica' : `Aguardando ${d.aguardando}`}
              </p>
              <p className="text-[14px] text-[var(--ink-muted)]">
                {feita ? 'Esta etapa já foi feita.'
                  : fora ? 'Esta nota não passa por esta etapa.'
                    : d.podeAlterar ? 'Você pode aprovar agora.' : 'Você não tem permissão para aprovar esta etapa.'}
              </p>
            </div>
          </div>
          {feita && (d.responsavel || d.data || d.comoEnviada) && (
            <dl className="mt-4 rounded-2xl bg-[var(--bg)] divide-y divide-[var(--border)]">
              {d.responsavel && (
                <div className="flex items-center gap-3 px-4 h-12">
                  <User className="w-[18px] h-[18px] text-[var(--ink-faint)] shrink-0" strokeWidth={1.75} />
                  <dt className="sr-only">Quem aprovou</dt>
                  <dd className="text-[15px] text-[var(--ink)] truncate">{d.responsavel}</dd>
                </div>
              )}
              {d.data && (
                <div className="flex items-center gap-3 px-4 h-12">
                  <Calendar className="w-[18px] h-[18px] text-[var(--ink-faint)] shrink-0" strokeWidth={1.75} />
                  <dt className="sr-only">Quando</dt>
                  <dd className="text-[15px] text-[var(--ink)] tabular-nums">{formatDateTime(d.data)}</dd>
                </div>
              )}
              {d.comoEnviada && (
                <div className="flex items-start gap-3 px-4 py-3">
                  <Send className="w-[18px] h-[18px] mt-0.5 text-[var(--ink-faint)] shrink-0" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <dt className="text-[12.5px] text-[var(--ink-muted)]">Como a nota foi enviada</dt>
                    <dd className="text-[15px] text-[var(--ink)] whitespace-pre-wrap break-words">{d.comoEnviada}</dd>
                  </div>
                </div>
              )}
            </dl>
          )}
        </div>
      )}
    </FolhaCelular>
  );
}
