'use client';
import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import FolhaCelular from '@/vitrine/nf/components/ui/FolhaCelular';
import SeletorPresencaNota from '@/vitrine/nf/components/notas/SeletorPresencaNota';
import { formatNumeroNF } from '@/vitrine/nf/lib/utils/formatacao';
import { vibrar } from '@/vitrine/nf/lib/utils/haptico';
import { salvarChecklist } from '@/vitrine/nf/lib/utils/leitorPreferencias';
import type { PresencaNaNota } from '@/vitrine/nf/lib/utils/presencaNaNota';
import type { CampoEtapa } from '@/vitrine/nf/lib/utils/obraCelular';

// Deslizar o cartão para aprovar NUNCA aprova direto (pedido do usuário 2026-11-05): sobe esta folha, que pergunta qual etapa
// aprovar (Adm. de Obras, Escritório...) quando há mais de uma ao alcance da pessoa e, para a Adm. de Obras, o que está presente na
// nota (CNO, endereço ou os dois). Nada vem marcado: a escolha é feita a cada nota, sem lembrar a anterior.

const NOMES: Record<CampoEtapa, string> = {
  status_proc_obra: 'Adm. de Obras',
  status_proc_engenharia: 'Engenharia',
  status_proc_escritorio: 'Escritório',
  status_medicao: 'Medição',
};

export default function AprovarDeslizeFolha({ aberta, numeroNf, razaoSocial, etapas, aoFechar, aoAprovar }: {
  aberta: boolean;
  numeroNf: string | null;
  razaoSocial: string | null;
  etapas: CampoEtapa[];
  aoFechar: () => void;
  /** Etapa escolhida e, só para a Adm. de Obras, o que está presente na nota. */
  aoAprovar: (campo: CampoEtapa, presenca: PresencaNaNota | '') => void;
}) {
  const [campo, setCampo] = useState<CampoEtapa | ''>('');
  const [presenca, setPresenca] = useState<PresencaNaNota | ''>('');
  // Cada abertura começa do zero; com uma etapa só, ela já vem escolhida (não há o que perguntar).
  useEffect(() => {
    if (!aberta) return;
    setPresenca('');
    setCampo(etapas.length === 1 ? etapas[0] : '');
  }, [aberta, etapas]);

  const precisaPresenca = campo === 'status_proc_obra';
  const pronto = campo !== '' && (!precisaPresenca || presenca !== '');

  function confirmar() {
    const escolhida = campo;
    if (!pronto || !escolhida) return;
    vibrar('sucesso');
    if (escolhida === 'status_proc_obra' && presenca) salvarChecklist(window.localStorage, { presenca });
    aoAprovar(escolhida, presenca);
  }

  return (
    <FolhaCelular
      aberta={aberta}
      aoFechar={aoFechar}
      titulo="Aprovar nota"
      rodape={(
        <button
          type="button"
          onClick={confirmar}
          disabled={!pronto}
          className="w-full h-[52px] rounded-2xl text-[17px] font-semibold inline-flex items-center justify-center gap-2 bg-[#10B981] text-white disabled:bg-[var(--bg)] disabled:text-[var(--ink-faint)] transition-colors duration-200"
        >
          <Check className="w-5 h-5" strokeWidth={2.75} />
          {campo ? `Aprovar ${NOMES[campo]}` : 'Escolha a etapa'}
        </button>
      )}
    >
      <div className="px-5 pb-2">
        <p className="text-[15px] font-semibold text-[var(--ink)] truncate">NF {formatNumeroNF(numeroNf) || '—'}</p>
        <p className="text-[14px] text-[var(--ink-muted)] truncate">{razaoSocial || 'Fornecedor sem nome'}</p>

        {etapas.length > 1 && (
          <div role="radiogroup" aria-label="Qual etapa você está aprovando?" className="mt-4">
            <p className="label">Qual etapa você está aprovando? <span className="text-red-500">*</span></p>
            <div className="grid gap-2">
              {etapas.map(e => {
                const ativo = campo === e;
                return (
                  <button
                    key={e}
                    type="button"
                    role="radio"
                    aria-checked={ativo}
                    onClick={() => { vibrar('toque'); setCampo(e); }}
                    className={`h-[52px] px-4 rounded-2xl border text-left text-[16px] font-medium transition-[background-color,border-color,color] duration-200 ${
                      ativo ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                    }`}
                  >
                    {NOMES[e]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {precisaPresenca && (
          <div className="mt-4">
            <SeletorPresencaNota valor={presenca} aoMudar={v => { vibrar('toque'); setPresenca(v); }} grande />
          </div>
        )}
      </div>
    </FolhaCelular>
  );
}
