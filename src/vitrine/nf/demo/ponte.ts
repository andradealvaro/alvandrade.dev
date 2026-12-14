'use client';
import { useEffect } from 'react';

// Conversa entre o portfólio (página de fora) e as páginas da vitrine (dentro dos iframes).
// Só aceita mensagens da mesma origem.

export type MensagemVitrine =
  | { tipo: 'vitrine-tema'; escuro: boolean }
  | { tipo: 'vitrine-abrir-nota'; id: string }
  | { tipo: 'vitrine-nota-mudou'; id: string; numero: string };

export function avisarPai(msg: MensagemVitrine) {
  if (typeof window === 'undefined' || window.parent === window) return;
  window.parent.postMessage(msg, window.location.origin);
}

export function dentroDoPortfolio(): boolean {
  return typeof window !== 'undefined' && window.parent !== window;
}

/** Escuta mensagens do portfólio. O tema já é tratado aqui; o resto vai para `aoReceber`. */
export function useMensagensDoPai(aoReceber?: (msg: MensagemVitrine) => void) {
  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const msg = e.data as MensagemVitrine | undefined;
      if (!msg || typeof msg !== 'object' || typeof msg.tipo !== 'string') return;
      if (msg.tipo === 'vitrine-tema') document.documentElement.classList.toggle('dark', !!msg.escuro);
      aoReceber?.(msg);
    };
    window.addEventListener('message', ouvir);
    return () => window.removeEventListener('message', ouvir);
  }, [aoReceber]);
}
