'use client';
import React from 'react';
import {
  Activity, BarChart3, Bell, Building2, CheckCircle2, ChevronDown, FileText, HardHat, HelpCircle, Home, Inbox,
  LayoutGrid, List, Megaphone, Search, Settings, ShieldCheck, Sparkles, Star, Users, type LucideIcon,
} from 'lucide-react';
import { useMensagensDoPai } from '@/vitrine/nf/demo/ponte';
import { OBRAS_DEMO, OBRAS_EM_DIA, TOTAL_PENDENTES, type ObraDemo } from '@/vitrine/nf/demo/obras';

// Tela inicial do Solidum NF no computador (lista de Obras), com a mesma marcação de
// src/app/obras/page.tsx e src/components/layout/SideRail.tsx do sistema. Desenhada para 1280 x 700,
// sem rolagem: o portfólio reduz a página inteira para caber na moldura.

interface ItemMenu { rotulo: string; icone: LucideIcon; ativo?: boolean }
const GRUPOS: { titulo: string; itens: ItemMenu[] }[] = [
  { titulo: 'Principal', itens: [
    { rotulo: 'Obras', icone: Building2, ativo: true },
    { rotulo: 'Central de Notas', icone: FileText },
    { rotulo: 'Alertas', icone: Bell },
  ] },
  { titulo: 'Operação', itens: [
    { rotulo: 'Relatórios', icone: BarChart3 },
    { rotulo: 'Fila da Qive', icone: Inbox },
    { rotulo: 'Saúde do Sistema', icone: Activity },
  ] },
  { titulo: 'Administração', itens: [
    { rotulo: 'Usuários', icone: Users },
    { rotulo: 'Cadastro de Obras', icone: HardHat },
    { rotulo: 'Perfis de Permissão', icone: ShieldCheck },
  ] },
  { titulo: 'Sistema', itens: [
    { rotulo: 'Configurações', icone: Settings },
    { rotulo: 'Ajuda', icone: HelpCircle },
  ] },
];

function BarraLateral() {
  return (
    <aside className="w-[212px] shrink-0 h-full flex flex-col" style={{ background: 'linear-gradient(160deg,#1A2132 0%,#12172C 100%)' }}>
      <div className="h-16 px-4 flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-[10px] bg-white/10 inline-flex items-center justify-center font-display font-bold text-[16px] text-white">S</span>
        <span className="text-[14px] font-semibold text-white">Solidum NF</span>
      </div>
      <div className="h-px bg-white/[0.06] mx-3" />
      <nav className="flex-1 px-3 pt-3 space-y-4 overflow-hidden">
        {GRUPOS.map(g => (
          <div key={g.titulo}>
            <p className="px-2 mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.07em] text-[#9BA3B8]">
              <span className="w-2 h-[2px] rounded-full bg-[#5C7AFF]" />
              {g.titulo.toUpperCase()}
            </p>
            {g.itens.map(i => {
              const Icone = i.icone;
              return (
                <div
                  key={i.rotulo}
                  className={`relative h-10 px-1.5 rounded-xl flex items-center gap-2.5 text-[12.5px] font-medium ${i.ativo ? 'text-white bg-[rgba(54,84,246,0.16)]' : 'text-[#B7BDCC]'}`}
                >
                  {i.ativo && <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-full bg-[#5C7AFF]" />}
                  <span
                    className="w-[30px] h-[30px] rounded-lg inline-flex items-center justify-center"
                    style={{ background: i.ativo ? 'rgba(54,84,246,0.22)' : 'rgba(255,255,255,0.045)' }}
                  >
                    <Icone className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  {i.rotulo}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="h-px bg-white/[0.06] mx-3" />
      <div className="h-16 px-4 flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-full bg-[#3654F6] inline-flex items-center justify-center text-[12px] font-semibold text-white">VI</span>
        <span className="min-w-0">
          <span className="block text-[12.5px] font-semibold text-white leading-4">Visitante</span>
          <span className="block text-[11px] text-[#9BA3B8] leading-4">Demonstração</span>
        </span>
      </div>
    </aside>
  );
}

function corPendencias(n: number): string {
  if (n < 20) return 'bg-slate-400';
  if (n >= 100) return 'bg-red-500';
  return 'bg-amber-500';
}

function CartaoObra({ obra }: { obra: ObraDemo }) {
  return (
    <div className="card h-full flex flex-col px-[19px] pt-[17px] pb-[18px]">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-[12px] text-[var(--ink-faint)] truncate">{obra.codigo}</span>
        <span className="flex items-center gap-1 shrink-0">
          <Home className={`w-[15px] h-[15px] ${obra.padrao ? 'text-[var(--accent)]' : 'text-[var(--ink-faint)]'}`} strokeWidth={1.75} fill={obra.padrao ? 'currentColor' : 'none'} />
          <Star className={`w-4 h-4 ${obra.favorita ? 'text-amber-400' : 'text-[var(--ink-faint)]'}`} strokeWidth={1.75} fill={obra.favorita ? 'currentColor' : 'none'} />
        </span>
      </div>
      <div className="flex items-center gap-3 mb-3.5">
        <div className="w-14 h-14 rounded-[14px] flex items-center justify-center shrink-0 bg-blue-600/10 dark:bg-blue-600/[0.14]">
          <Building2 className="w-6 h-6 text-blue-600 dark:text-[#5B7CFA]" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-sans font-medium text-[15px] leading-[19px] text-[var(--ink)]">{obra.nome}</h3>
          <p className="mt-0.5 text-[12px] leading-4 text-[var(--ink-muted)] truncate">{obra.cliente}</p>
        </div>
      </div>
      <div className="mt-auto pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
        {obra.pendentes > 0 ? (
          <>
            <span className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-[20px] leading-6 font-semibold tabular-nums tracking-tight text-[var(--ink)]">{obra.pendentes}</span>
              <span className="text-[12px] text-[var(--ink-muted)]">pendente{obra.pendentes === 1 ? '' : 's'}</span>
            </span>
            <span className="w-[72px] h-1 rounded-full bg-[var(--border-subtle)] overflow-hidden shrink-0">
              <span className={`block h-full rounded-full ${corPendencias(obra.pendentes)}`} style={{ width: `${Math.max(8, Math.min(100, (obra.pendentes / 30) * 100))}%` }} />
            </span>
          </>
        ) : (
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-green-700 dark:text-green-400 leading-6">
            <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
            Em dia
          </span>
        )}
      </div>
    </div>
  );
}

const BOTAO = 'h-9 px-3.5 rounded-xl inline-flex items-center gap-2 text-[13px] font-semibold';

export default function InicioComputador() {
  useMensagensDoPai();

  const indicadores = [
    { cor: 'bg-slate-400', numero: OBRAS_DEMO.length, rotulo: 'Obras ativas', corNumero: 'text-[var(--ink)]' },
    { cor: 'bg-amber-500', numero: TOTAL_PENDENTES, rotulo: 'Pendências no total', corNumero: 'text-[#C2531F] dark:text-[#F2B94D]' },
    { cor: 'bg-emerald-500', numero: OBRAS_EM_DIA, rotulo: 'Em dia (sem pendência)', corNumero: 'text-[#0F7A5A] dark:text-emerald-400' },
  ];

  return (
    <div className="h-screen flex overflow-hidden bg-[var(--bg)] select-none">
      <BarraLateral />

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <header className="h-14 shrink-0 px-[32px] flex items-center justify-between gap-4">
          <span className="w-[340px] h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 flex items-center gap-2 text-[13px] text-[var(--ink-faint)]">
            <Search className="w-4 h-4" strokeWidth={1.75} />
            <span className="flex-1">Buscar telas, notas e ajuda</span>
            <kbd className="rounded-md border border-[var(--border)] px-1.5 text-[11px] font-sans">Ctrl K</kbd>
          </span>
          <span className="flex items-center gap-1 text-[var(--ink-muted)]">
            {[HelpCircle, Sparkles, Bell, Megaphone, Settings].map((Icone, i) => (
              <span key={i} className="relative w-9 h-9 rounded-lg inline-flex items-center justify-center">
                <Icone className="w-[18px] h-[18px]" strokeWidth={1.5} />
                {Icone === Bell && <span className="absolute top-[7px] right-[8px] w-2 h-2 rounded-full bg-[#F2555A] ring-2 ring-[var(--bg)]" />}
              </span>
            ))}
            <span className="ml-2 w-8 h-8 rounded-full bg-[#3654F6] inline-flex items-center justify-center text-[12px] font-semibold text-white">VI</span>
          </span>
        </header>

        <main className="flex-1 min-h-0 overflow-hidden px-[32px]">
          <div className="pt-3 pb-5 flex items-end justify-between gap-6">
            <div>
              <h1 className="font-display font-bold text-[22px] leading-7 text-[var(--ink)]">Obras</h1>
              <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">Selecione uma obra para acessar as notas fiscais.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`${BOTAO} bg-[var(--accent)] text-white`}><FileText className="w-4 h-4" strokeWidth={1.75} />Central de Notas</span>
              <span className={`${BOTAO} border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]`}>
                Inserir NF
                <kbd className="rounded-md border border-[var(--border)] px-1.5 text-[11px] font-sans font-medium text-[var(--ink-faint)]">U</kbd>
              </span>
              <span className={`${BOTAO} border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]`}><Inbox className="w-4 h-4" strokeWidth={1.75} />Fila da Qive</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-[804px] mb-5">
            {indicadores.map(ind => (
              <div key={ind.rotulo} className="card h-[62px] px-4 flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full shrink-0 ${ind.cor}`} />
                <div className="min-w-0">
                  <div className={`font-display font-bold text-[22px] leading-[22px] ${ind.corNumero}`}>{ind.numero}</div>
                  <div className="text-[12px] text-[var(--ink-faint)] leading-tight mt-0.5 truncate">{ind.rotulo}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <span className="w-[384px] h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 relative flex items-center text-[13px] text-[var(--ink-faint)]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
              Buscar obra, código ou CNPJ
            </span>
            <span className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 flex items-center gap-6 text-[13px] text-[var(--ink)]">
              Nome (A a Z)
              <ChevronDown className="w-4 h-4 text-[var(--ink-faint)]" strokeWidth={1.75} />
            </span>
            <span className="relative ml-auto inline-flex items-center gap-0.5 p-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <span className="w-8 h-8 rounded-[10px] bg-blue-600/10 dark:bg-blue-600/[0.18] inline-flex items-center justify-center text-blue-600 dark:text-blue-400">
                <LayoutGrid className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="w-8 h-8 rounded-[10px] inline-flex items-center justify-center text-[var(--ink-faint)]">
                <List className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4">
            {OBRAS_DEMO.map(o => <CartaoObra key={o.codigo} obra={o} />)}
          </div>
        </main>
      </div>
    </div>
  );
}
