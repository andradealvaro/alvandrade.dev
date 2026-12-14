'use client';
import React, { useEffect, useMemo, useState } from 'react';
import FolhaCelular from '@/vitrine/nf/components/ui/FolhaCelular';
import { dataBR, sugestoesDeData, validarDataCorrigida, ymdBrasilia } from '@/vitrine/nf/lib/utils/dataSuspeita';
import type { NotaFiscal } from '@/vitrine/nf/types';

// Folha "Corrigir data de emissão" do celular (Figma "Propostas QoL", quadro 2). Abre quando a nota saiu da leitura com o ano
// suspeito: mostra a data lida riscada, as duas datas prováveis (mesmo dia e mês, no ano em que a nota entrou no sistema e no
// anterior) e um campo de data para qualquer outra. Quem grava é `aoSalvar` (a tela da obra), que confere a data de novo.

function mesAno(ymd: string): string {
  const [a, m] = ymd.split('-').map(Number);
  if (!a || !m) return '';
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(a, m - 1, 1)));
}

export default function CorrigirDataFolha({ aberta, aoFechar, nf, aoSalvar }: {
  aberta: boolean;
  aoFechar: () => void;
  nf: NotaFiscal;
  /** Devolve true quando gravou (a folha fecha); false quando não (o aviso já saiu na tela e a folha continua aberta). */
  aoSalvar: (novaData: string) => Promise<boolean>;
}) {
  const lida = (nf.data_emissao ?? '').slice(0, 10);
  const entrada = useMemo(() => ymdBrasilia(nf.created_at), [nf.created_at]);
  const sugestoes = useMemo(() => sugestoesDeData(lida, entrada), [lida, entrada]);
  const [valor, setValor] = useState(sugestoes[0] ?? '');
  const [outra, setOutra] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Cada abertura recomeça da primeira sugestão (a folha fica montada com o cartão).
  useEffect(() => {
    if (aberta) { setValor(sugestoes[0] ?? ''); setOutra(sugestoes.length === 0); setSalvando(false); }
  }, [aberta, sugestoes]);

  const erro = valor ? validarDataCorrigida(valor, entrada) : null;
  const podeSalvar = !!valor && !erro && !salvando;

  async function salvar() {
    if (!podeSalvar) return;
    setSalvando(true);
    try {
      const ok = await aoSalvar(valor);
      if (ok) aoFechar();
    } catch (e) {
      console.error('[CorrigirDataFolha] salvar:', e, { nfId: nf.id, valor });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <FolhaCelular
      aberta={aberta}
      aoFechar={aoFechar}
      titulo="Corrigir data de emissão"
      rodape={(
        <div className="flex gap-3">
          <button type="button" onClick={aoFechar} className="h-12 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[16px] font-semibold text-[var(--ink)]">Cancelar</button>
          <button type="button" onClick={salvar} disabled={!podeSalvar} className="h-12 flex-[1.6] rounded-2xl bg-[var(--accent)] text-[16px] font-semibold text-white disabled:opacity-50">
            {salvando ? 'Salvando…' : 'Salvar data'}
          </button>
        </div>
      )}
    >
      <div className="px-5 pb-2">
        <p className="text-[14px] text-[var(--ink-muted)]">
          Lida do documento: <span className="font-semibold tabular-nums text-[var(--danger-ink)] line-through">{dataBR(lida)}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Datas prováveis">
          {sugestoes.map(s => {
            const ativa = !outra && valor === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={ativa}
                onClick={() => { setOutra(false); setValor(s); }}
                className={`alvo-toque-v relative h-10 rounded-full border px-4 text-[15px] font-semibold tabular-nums ${ativa ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'}`}
              >
                {dataBR(s)}
              </button>
            );
          })}
          <button
            type="button"
            role="radio"
            aria-checked={outra}
            onClick={() => setOutra(true)}
            className={`alvo-toque-v relative h-10 rounded-full border px-4 text-[15px] font-semibold ${outra ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'}`}
          >
            Outra data
          </button>
        </div>
        <label className="mt-3 block">
          <span className="sr-only">Data de emissão</span>
          <input
            type="date"
            value={valor}
            max={entrada || undefined}
            onChange={e => { setValor(e.target.value); setOutra(true); }}
            aria-invalid={!!erro}
            className={`h-[52px] w-full rounded-xl border-2 bg-[var(--surface)] px-3.5 text-[17px] font-semibold tabular-nums text-[var(--ink)] outline-none ${erro ? 'border-[var(--danger-ink)]' : 'border-[var(--accent)]'}`}
          />
        </label>
        <p role={erro ? 'alert' : undefined} className={`mt-3 text-[13px] leading-[18px] ${erro ? 'text-[var(--danger-ink)]' : 'text-[var(--ink-muted)]'}`}>
          {erro ?? (valor && entrada
            ? `Emitida em ${mesAno(valor)}, a data fica coerente com a entrada da nota no sistema (${dataBR(entrada)}). A alteração é registrada no histórico.`
            : 'A alteração é registrada no histórico.')}
        </p>
      </div>
    </FolhaCelular>
  );
}
