'use client';
import React, { useEffect, useState } from 'react';
import { AlertTriangle, BatteryFull, Bell, ChevronDown, ChevronRight, ClipboardList, ScanLine, Search, Signal, Wifi } from 'lucide-react';
import BarraInferior from '@/vitrine/nf/components/layout/BarraInferior';
import { useMensagensDoPai } from '@/vitrine/nf/demo/ponte';
import { OBRAS_COM_PENDENCIA, OBRAS_EM_DIA, TOTAL_ALERTAS, TOTAL_PENDENTES, saudacaoAgora } from '@/vitrine/nf/demo/obras';

// Início do Solidum NF no celular (mesma marcação de src/app/inicio/page.tsx), desenhado na medida
// exata de um iPhone (390 x 844): barra de status, cabeçalho, conteúdo e barra de baixo, sem rolagem.

const NAVY = 'linear-gradient(160deg,#1A2132 0%,#12172C 100%)';

export default function InicioCelular() {
  useMensagensDoPai();
  const [agora, setAgora] = useState<{ saudacao: string; data: string } | null>(null);
  // Hora e data só no navegador: a página é gerada no build, e a saudação dele estaria errada.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setAgora(saudacaoAgora()); }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[var(--bg)] select-none">
      {/* Barra de status + ilha e cabeçalho num fundo só: com um fundo em cada, a tela reduzida
          mostrava um fio claro entre os dois. */}
      <div className="shrink-0" style={{ background: NAVY }}>
        <div className="relative shrink-0 h-[50px] px-8 flex items-center justify-between text-white">
          <span className="text-[15px] font-semibold tracking-[-0.2px] w-[54px] text-center">9:41</span>
          <span aria-hidden className="absolute left-1/2 top-[11px] -translate-x-1/2 w-[122px] h-[34px] rounded-full bg-black" />
          <span className="flex items-center gap-1.5">
            <Signal className="w-[17px] h-[17px]" strokeWidth={2.4} />
            <Wifi className="w-[17px] h-[17px]" strokeWidth={2.4} />
            <BatteryFull className="w-[24px] h-[24px]" strokeWidth={1.8} />
          </span>
        </div>

        <header className="shrink-0 h-[60px] px-3 flex items-center justify-between">
          <span className="flex items-center gap-2 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/vitrine/solidum-s.svg" alt="" className="h-8 w-auto shrink-0 brightness-0 invert" />
            <span className="text-[14px] font-semibold text-white">Solidum NF</span>
          </span>
          <span className="flex items-center gap-1 text-white/80">
            <span className="w-9 h-9 inline-flex items-center justify-center"><Search className="w-[18px] h-[18px]" strokeWidth={1.75} /></span>
            <span className="relative w-9 h-9 inline-flex items-center justify-center">
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <span className="absolute top-[7px] right-[8px] w-2 h-2 rounded-full bg-[#F2555A] ring-2 ring-[#161C30]" />
            </span>
            <span className="ml-1 w-8 h-8 rounded-full bg-[#3654F6] inline-flex items-center justify-center text-[12px] font-semibold text-white">VI</span>
          </span>
        </header>
      </div>

      <main className="flex-1 min-h-0 overflow-hidden px-4 pt-3 space-y-4">
        <div>
          <p className="text-[13px] leading-[18px] min-h-[18px] text-[var(--ink-muted)]">{agora?.data ?? ''}</p>
          <h1 className="font-display font-bold text-[26px] leading-8 tracking-[-0.5px] text-[var(--ink)]">
            {agora ? `${agora.saudacao}, Visitante` : 'Olá, Visitante'}
          </h1>
        </div>

        <div className="w-full flex items-center gap-2.5 rounded-[14px] bg-[#FEF3C7] dark:bg-amber-500/15 text-[#92400E] dark:text-amber-300 px-3.5 py-2.5 text-[13px] font-semibold">
          <AlertTriangle className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
          <span className="flex-1">{TOTAL_ALERTAS === 1 ? '1 alerta ativo' : `${TOTAL_ALERTAS} alertas ativos`}</span>
          <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={2} />
        </div>

        <section className="rounded-[28px] bg-[var(--accent)] text-[var(--accent-ink)] p-5 shadow-[0_10px_28px_rgba(54,84,246,0.32)]">
          <div className="w-full flex items-center gap-4">
            <span className="relative w-16 h-16 rounded-full bg-white text-[var(--accent)] inline-flex items-center justify-center shrink-0 shadow-[0_0_0_6px_rgba(255,255,255,0.16)]">
              <ScanLine className="w-8 h-8" strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-bold text-[24px] leading-7 tracking-[-0.4px]">Escanear nota</span>
              <span className="block text-[14px] opacity-85">Receber, aprovar ou consultar</span>
            </span>
          </div>
          <div className="mt-4 w-full flex items-center gap-2 rounded-full bg-white/[0.18] px-3.5 h-10 text-[14px] font-semibold">
            <ClipboardList className="w-[18px] h-[18px]" strokeWidth={1.9} />
            <span className="flex-1">Modo: Aprovar</span>
            <ChevronDown className="w-[18px] h-[18px]" strokeWidth={2} />
          </div>
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-[18px] tracking-[-0.2px] text-[var(--ink)]">O que fazer agora</h2>
            <span className="rounded-full bg-[var(--accent-soft)] text-[var(--accent)] px-2.5 py-0.5 text-[12px] font-semibold">
              {TOTAL_PENDENTES} pendentes
            </span>
          </div>
          <div className="space-y-2.5">
            {OBRAS_COM_PENDENCIA.map(o => (
              <div key={o.codigo} className="card p-4 flex items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-[var(--ink)] truncate">{o.nome}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-2">
                    {o.pendentes > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] px-2.5 py-0.5 text-[12px] font-semibold">
                        <ClipboardList className="w-3 h-3" strokeWidth={2.4} /> {o.pendentes} a processar
                      </span>
                    )}
                    {o.alertas > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] dark:bg-red-500/15 text-[#B91C1C] dark:text-red-300 px-2.5 py-0.5 text-[12px] font-semibold">
                        <AlertTriangle className="w-3 h-3" strokeWidth={2.4} /> {o.alertas} {o.alertas === 1 ? 'alerta' : 'alertas'}
                      </span>
                    )}
                  </span>
                </span>
                <ChevronRight className="w-[18px] h-[18px] text-[var(--ink-faint)] shrink-0" strokeWidth={1.75} />
              </div>
            ))}
          </div>
          <p className="text-[13px] text-[var(--ink-muted)] px-1">
            {OBRAS_EM_DIA} obras em dia · <span className="font-semibold text-[var(--accent)]">ver todas as obras</span>
          </p>
        </section>
      </main>

      <BarraInferior ativa="inicio" />
    </div>
  );
}
