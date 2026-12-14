'use client';
import React from 'react';
import { OPCOES_PRESENCA, type PresencaNaNota } from '@/vitrine/nf/lib/utils/presencaNaNota';

// Escolha única do checklist da Adm. de Obras: o que está presente na nota (CNO, endereço ou os dois).
// `grande` = versão de toque do celular (altura 48).
export default function SeletorPresencaNota({ valor, aoMudar, plural, desabilitado, grande }: {
  valor: PresencaNaNota | '';
  aoMudar: (v: PresencaNaNota) => void;
  plural?: boolean;
  desabilitado?: boolean;
  grande?: boolean;
}) {
  const rotuloGrupo = plural ? 'O que está presente nas notas?' : 'O que está presente na nota?';
  return (
    <div role="radiogroup" aria-label={rotuloGrupo}>
      <p className="label">{rotuloGrupo} <span className="text-red-500">*</span></p>
      <div className="grid grid-cols-3 gap-2">
        {OPCOES_PRESENCA.map(o => {
          const ativo = valor === o.valor;
          return (
            <button
              key={o.valor}
              type="button"
              role="radio"
              aria-checked={ativo}
              disabled={desabilitado}
              onClick={() => aoMudar(o.valor)}
              className={`rounded-xl border text-sm font-medium transition-colors disabled:opacity-50 ${grande ? 'h-[48px] text-[14px]' : 'h-10'} ${
                ativo
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {o.rotulo}
            </button>
          );
        })}
      </div>
    </div>
  );
}
