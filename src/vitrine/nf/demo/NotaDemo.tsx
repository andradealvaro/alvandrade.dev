'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DanfeNfe from '@/vitrine/nf/components/notas/DanfeNfe';
import { parseNotaCompletaNfe } from '@/vitrine/nf/lib/utils/parseNfe';
import { IDS_DEMO, xmlDemo } from './dados';
import { avisarPai, useMensagensDoPai, type MensagemVitrine } from './ponte';

// A nota aberta: o XML fictício passa pelo mesmo leitor do sistema (parseNotaCompletaNfe) e vira a DANFE do sistema.
// Quem está no portfólio troca a nota por mensagem, sem recarregar o iframe.

export default function NotaDemo() {
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    const pedido = new URLSearchParams(window.location.search).get('n');
    // Lê a URL só no navegador (a página é estática).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setId(pedido && IDS_DEMO.includes(pedido) ? pedido : IDS_DEMO[0]);
  }, []);

  useMensagensDoPai(useCallback((msg: MensagemVitrine) => {
    if (msg.tipo === 'vitrine-abrir-nota' && IDS_DEMO.includes(msg.id)) {
      setId(msg.id);
      window.scrollTo({ top: 0 });
    }
  }, []));

  const dados = useMemo(() => {
    const xml = id ? xmlDemo(id) : null;
    return xml ? parseNotaCompletaNfe(xml) : null;
  }, [id]);

  useEffect(() => { if (id && dados) avisarPai({ tipo: 'vitrine-nota-mudou', id, numero: dados.numero }); }, [id, dados]);

  if (!dados) return <div className="min-h-[100dvh]" />;

  return (
    <main className="min-h-[100dvh] bg-white p-4">
      <div key={id} className="entra-escalonado">
        <div><DanfeNfe dados={dados} /></div>
      </div>
    </main>
  );
}
