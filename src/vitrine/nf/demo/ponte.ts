'use client';
import { useEffect } from 'react';

// O portfólio (página de fora) avisa as telas da vitrine (dentro dos iframes) quando o tema muda.
// Só aceita mensagens da mesma origem.

export type MensagemVitrine = { tipo: 'vitrine-tema'; escuro: boolean };

export function useMensagensDoPai() {
  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const msg = e.data as MensagemVitrine | undefined;
      if (msg && typeof msg === 'object' && msg.tipo === 'vitrine-tema') {
        document.documentElement.classList.toggle('dark', !!msg.escuro);
      }
    };
    window.addEventListener('message', ouvir);
    // A tela só carrega perto de aparecer: o tema do site pode ter mudado depois que o endereço
    // (?tema=) foi montado, então confere direto na página de fora.
    const fora = window.parent !== window ? window.parent.document.documentElement : null;
    if (fora) document.documentElement.classList.toggle('dark', fora.getAttribute('data-theme') !== 'light');
    return () => window.removeEventListener('message', ouvir);
  }, []);
}
