'use client';
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Check, AlertCircle, X, Undo2 } from 'lucide-react';
import { vibrar } from '@/vitrine/nf/lib/utils/haptico';

type ToastType = 'success' | 'error';
/** Botão opcional do aviso (ex.: "Desfazer" logo depois de aprovar). Fica visível por `duracaoMs`. */
export interface AcaoToast { rotulo: string; aoClicar: () => void }
interface ToastOpcoes { acao?: AcaoToast; duracaoMs?: number }
interface ToastItem { id: number; type: ToastType; message: string; saindo: boolean; acao?: AcaoToast; duracaoMs: number }

interface ToastContextValue {
  success: (message: string, opcoes?: ToastOpcoes) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// Toasts flutuantes (2026-10-20, desenho do Figma "Obras (toast de feedback)") — canal de feedback
// de ação chamável de qualquer componente via useToast(), no lugar dos banners inline que
// empurravam o conteúdo da tela pra baixo. Sem lib nova (sonner etc.) — 1 context pequeno.
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast precisa estar dentro de <ToastProvider>');
  return ctx;
}

const DURACAO_MS = 4500;
const DURACAO_ERRO_MS = 7000; // erro fica mais tempo — a pessoa precisa conseguir ler o motivo
const SAIDA_MS = 200;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const proximoId = useRef(0);

  // Remoção em 2 tempos: marca "saindo" (anima a saída) e só depois tira do DOM.
  const remover = useCallback((id: number) => {
    setToasts(ts => ts.map(t => (t.id === id ? { ...t, saindo: true } : t)));
    window.setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), SAIDA_MS);
  }, []);

  const mostrar = useCallback((type: ToastType, message: string, opcoes?: ToastOpcoes) => {
    const id = proximoId.current++;
    // Reforço tátil discreto (só Android, desligável em Minha conta > Aparência).
    vibrar(type === 'error' ? 'erro' : 'sucesso');
    // No máximo 4 empilhados — o mais antigo sai quando chega um 5º.
    const duracaoMs = opcoes?.duracaoMs ?? (type === 'error' ? DURACAO_ERRO_MS : DURACAO_MS);
    setToasts(ts => [...ts.slice(-3), { id, type, message, saindo: false, acao: opcoes?.acao, duracaoMs }]);
    window.setTimeout(() => remover(id), duracaoMs);
  }, [remover]);

  const value = useMemo<ToastContextValue>(() => ({
    success: (msg, opcoes) => mostrar('success', msg, opcoes),
    error: msg => mostrar('error', msg),
  }), [mostrar]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="toasts-container fixed bottom-8 right-8 z-[110] flex flex-col items-end gap-2.5 pointer-events-none max-sm:left-4 max-sm:right-4 max-sm:bottom-[calc(92px+env(safe-area-inset-bottom))]"
      >
        {toasts.map(t => (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={`toast-item relative overflow-hidden pointer-events-auto flex items-center gap-2.5 min-h-[50px] max-w-[420px] pl-4 pr-2 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] max-sm:w-full max-sm:max-w-none max-sm:min-h-[52px] max-sm:rounded-2xl max-sm:bg-[#172033] max-sm:border-transparent max-sm:shadow-[0_12px_32px_rgba(9,12,24,0.32)] dark:max-sm:bg-[#0B1222] dark:max-sm:border-white/10 ${t.saindo ? 'toast-saindo' : ''}`}
          >
            <span
              className={`w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 ${
                t.type === 'success'
                  ? 'bg-[#2db88e]/[0.14] text-[#1f9a75] dark:text-[#4fd1a8] max-sm:bg-transparent max-sm:text-[#34D399]'
                  : 'bg-[#dc2626]/[0.14] text-[#dc2626] dark:text-[#f87171] max-sm:bg-transparent max-sm:text-[#F87171]'
              }`}
              aria-hidden
            >
              {t.type === 'success' ? <Check className="w-[13px] h-[13px] max-sm:w-[18px] max-sm:h-[18px]" strokeWidth={2.75} /> : <AlertCircle className="w-[13px] h-[13px]" strokeWidth={2.25} />}
            </span>
            {/* Celular: pílula escura acima da barra de baixo (Figma "Obra no celular v3", quadro 4), com o "Desfazer" em destaque. */}
            <p className="text-[13px] font-medium leading-[19px] text-[var(--ink)] flex-1 min-w-0 max-sm:text-[15px] max-sm:font-semibold max-sm:text-white">{t.message}</p>
            {t.acao && (
              <button
                type="button"
                onClick={() => { const a = t.acao; remover(t.id); a?.aoClicar(); }}
                className="shrink-0 px-2.5 h-7 rounded-lg text-[12.5px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-600/[0.08] transition-colors inline-flex items-center gap-1.5 max-sm:h-9 max-sm:px-3 max-sm:text-[15px] max-sm:text-[#9DB0FF] max-sm:active:bg-white/10"
              >
                {t.acao.rotulo === 'Desfazer' && <Undo2 className="hidden max-sm:block w-[17px] h-[17px]" strokeWidth={2.25} aria-hidden />}
                {t.acao.rotulo}
              </button>
            )}
            {/* Aviso com ação: a barra fina esvazia no tempo em que o botão ainda vale (globals.css .toast-tempo). */}
            {t.acao && (
              <span
                aria-hidden
                className="toast-tempo absolute left-0 bottom-0 h-[2px] w-full bg-blue-600/40 dark:bg-blue-400/40 max-sm:bg-[#9DB0FF]/60"
                style={{ animationDuration: `${t.duracaoMs}ms` }}
              />
            )}
            <button
              onClick={() => remover(t.id)}
              aria-label="Fechar aviso"
              className={`w-7 h-7 shrink-0 inline-flex items-center justify-center rounded-lg text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors max-sm:text-white/50 ${t.acao ? 'max-sm:hidden' : ''}`}
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
