'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ToastProvider, useToast } from '@/vitrine/nf/contexts/ToastContext';
import { CabecalhoObraCelular, VisoesObraCelular, BuscaObraCelular, RotuloListaCelular } from '@/vitrine/nf/components/notas/obraCelular/ControlesObraCelular';
import AprovarDeslizeFolha from '@/vitrine/nf/components/notas/obraCelular/AprovarDeslizeFolha';
import { CartaoNF } from '@/vitrine/nf/components/notas/nftable/CartaoNF';
import type { ContextoLinha, CampoStatus } from '@/vitrine/nf/components/notas/nftable/tipos';
import BarraInferior from '@/vitrine/nf/components/layout/BarraInferior';
import { notaProcessada } from '@/vitrine/nf/lib/notasQuery';
import { notaAProcessar, textoContagemLista, type CampoEtapa, type OrdemCelular, type VisaoObra } from '@/vitrine/nf/lib/utils/obraCelular';
import { textoPresenca, type PresencaNaNota } from '@/vitrine/nf/lib/utils/presencaNaNota';
import { formatNumeroNF } from '@/vitrine/nf/lib/utils/formatacao';
import type { NotaFiscal } from '@/vitrine/nf/types';
import { notasDemo, OBRA_DEMO, PERMISSOES_DEMO } from './dados';
import { avisarPai, dentroDoPortfolio, useMensagensDoPai } from './ponte';

// Tela da obra no celular do Solidum NF, com os componentes do sistema e notas fictícias guardadas só na memória da página.
// Deslizar para a direita abre a folha de aprovação de verdade; aprovar muda o trilho, os números e tira o cartão da visão.

const REGRAS = { engenhariaAtiva: false, medicaoConta: false };
const VOCE = { id: 'voce', nome: 'Você (demonstração)' };
const nada = () => {};

function naVisao(n: NotaFiscal, visao: VisaoObra): boolean {
  if (visao === 'processar') return notaAProcessar(n, REGRAS);
  if (visao === 'aprovadas') return notaProcessada(n);
  if (visao === 'alertas') return !!n.alerta_ativo;
  return true;
}

function ordenar(lista: NotaFiscal[], ordem: OrdemCelular): NotaFiscal[] {
  const c = [...lista];
  if (ordem === 'recentes') return c.sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (ordem === 'vencimento') return c.sort((a, b) => (a.data_vencimento ?? '9999').localeCompare(b.data_vencimento ?? '9999'));
  if (ordem === 'valor') return c.sort((a, b) => (b.valor_bruto ?? 0) - (a.valor_bruto ?? 0));
  if (ordem === 'fornecedor') return c.sort((a, b) => (a.razao_social ?? '').localeCompare(b.razao_social ?? '', 'pt-BR'));
  return c.sort((a, b) => a.created_at.localeCompare(b.created_at));
}

const CAMPOS_RESP: Record<CampoEtapa, [keyof NotaFiscal, keyof NotaFiscal, keyof NotaFiscal]> = {
  status_proc_obra: ['resp_proc_obra', 'data_proc_obra', 'resp_obra_profile'],
  status_proc_escritorio: ['resp_proc_escritorio', 'data_proc_escritorio', 'resp_escritorio_profile'],
  status_medicao: ['resp_medicao', 'data_medicao', 'resp_medicao_profile'],
  status_proc_engenharia: ['resp_proc_engenharia', 'data_proc_engenharia', 'resp_engenharia_profile'],
};

function Tela() {
  const toast = useToast();
  const router = useRouter();
  const [notas, setNotas] = useState<NotaFiscal[] | null>(null);
  const [visao, setVisao] = useState<VisaoObra>('processar');
  const [ordem, setOrdem] = useState<OrdemCelular>('antigas');
  const [busca, setBusca] = useState('');
  const [recolhendo, setRecolhendo] = useState<Set<string>>(new Set());
  const [destaque, setDestaque] = useState<string | null>(null);
  const [abrindo, setAbrindo] = useState<string | null>(null);
  const [folha, setFolha] = useState<{ nf: NotaFiscal; etapas: CampoEtapa[] } | null>(null);
  const [folhaAberta, setFolhaAberta] = useState(false);
  const notasRef = useRef<NotaFiscal[]>([]);
  useEffect(() => { notasRef.current = notas ?? []; }, [notas]);

  // As datas são relativas a hoje: monta só no navegador (o HTML do servidor ficaria com o dia do build).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setNotas(notasDemo()); }, []);

  useMensagensDoPai(useCallback(() => {}, []));

  const naoEstaAqui = useCallback((oque: string) => {
    toast.success(`${oque} fica no sistema real. Aqui dá para deslizar, aprovar e abrir as notas.`);
  }, [toast]);

  useEffect(() => {
    const aoBuscar = () => naoEstaAqui('A busca geral');
    window.addEventListener('nfp-abrir-busca', aoBuscar);
    return () => window.removeEventListener('nfp-abrir-busca', aoBuscar);
  }, [naoEstaAqui]);

  const contagens = useMemo(() => {
    const l = notas ?? [];
    return {
      processar: l.filter(n => naVisao(n, 'processar')).length,
      alertas: l.filter(n => naVisao(n, 'alertas')).length,
      todas: l.length,
      aprovadas: l.filter(n => naVisao(n, 'aprovadas')).length,
    };
  }, [notas]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const l = (notas ?? []).filter(n => (naVisao(n, visao) || recolhendo.has(n.id))
      && (!termo || (n.razao_social ?? '').toLowerCase().includes(termo) || n.numero_nf.includes(termo)));
    return ordenar(l, ordem);
  }, [notas, visao, busca, ordem, recolhendo]);

  const trocar = useCallback((id: string, nova: NotaFiscal) => {
    setNotas(prev => (prev ?? []).map(n => (n.id === id ? nova : n)));
  }, []);

  const aprovar = useCallback((nf: NotaFiscal, campo: CampoEtapa, presenca: PresencaNaNota | '') => {
    const atual = notasRef.current.find(n => n.id === nf.id) ?? nf;
    const [resp, data, perfil] = CAMPOS_RESP[campo];
    const aprovada = {
      ...atual, [campo]: 'realizado', [resp]: VOCE.id, [data]: new Date().toISOString(), [perfil]: { nome: VOCE.nome },
      ...(campo === 'status_proc_obra' && presenca ? { como_nota_foi_enviada: textoPresenca(presenca) } : {}),
    } as NotaFiscal;
    trocar(nf.id, aprovada);
    if (!naVisao(aprovada, visao)) {
      setRecolhendo(prev => new Set(prev).add(nf.id));
      window.setTimeout(() => setRecolhendo(prev => { const s = new Set(prev); s.delete(nf.id); return s; }), 720);
    }
    toast.success(`NF ${formatNumeroNF(nf.numero_nf)} aprovada`, {
      acao: {
        rotulo: 'Desfazer',
        aoClicar: () => { trocar(nf.id, atual); setDestaque(nf.id); window.setTimeout(() => setDestaque(null), 1700); },
      },
    });
  }, [trocar, visao, toast]);

  const desfazer = useCallback((nf: NotaFiscal, campo: string) => {
    const c = campo as CampoEtapa;
    if (!CAMPOS_RESP[c]) return;
    const [resp, data, perfil] = CAMPOS_RESP[c];
    trocar(nf.id, { ...nf, [c]: 'pendente', [resp]: null, [data]: null, [perfil]: undefined } as NotaFiscal);
    toast.success('Aprovação desfeita');
  }, [trocar, toast]);

  const abrirNota = useCallback((nf: NotaFiscal) => {
    setAbrindo(nf.id);
    window.setTimeout(() => {
      setAbrindo(null);
      if (dentroDoPortfolio()) avisarPai({ tipo: 'vitrine-abrir-nota', id: nf.id });
      else router.push(`/vitrine/nf/nota?n=${encodeURIComponent(nf.id)}`);
    }, 380);
  }, [router]);

  const pedirAprovacao = useCallback((nf: NotaFiscal, etapas: CampoStatus[]) => {
    if (etapas.length === 0) return;
    setFolha({ nf, etapas });
    setFolhaAberta(true);
  }, []);

  const ctx = useMemo<ContextoLinha>(() => ({
    alternarNomeExpandido: nada,
    alternarVisto: nada,
    colunasOcultas: new Set(),
    engenhariaAtiva: false,
    handleDownload: () => naoEstaAqui('Baixar o arquivo'),
    handleDownloadXmlOriginal: () => naoEstaAqui('Baixar o XML'),
    handleCompartilhar: () => naoEstaAqui('Compartilhar o PDF'),
    handleViewOnline: abrirNota,
    larguraRazao: 240,
    ocultarMedicao: true,
    onAlerta: nf => toast.error(nf.alerta_mensagem ?? 'Nota com alerta'),
    onAnexar: () => naoEstaAqui('Anexar documento'),
    onCancelar: () => naoEstaAqui('Cancelar a nota'),
    onConfirmarRevisao: nf => {
      trocar(nf.id, { ...nf, status_extracao: 'sucesso', motivo_revisao: null });
      toast.success('Dados conferidos');
    },
    onResolverData: undefined,
    onDesfazer: desfazer,
    onDispensar: () => naoEstaAqui('Dispensar a nota'),
    onExcluir: () => naoEstaAqui('Excluir a nota'),
    onHistorico: () => naoEstaAqui('O histórico'),
    onInlineEdit: async () => false,
    onMover: () => naoEstaAqui('Mover de obra'),
    onObservacoes: () => naoEstaAqui('Os comentários'),
    onReclassificarEscritorio: nada,
    onRevisar: abrirNota,
    onStatusClick: (nf, campo) => pedirAprovacao(nf, [campo]),
    onAprovarRapido: pedirAprovacao,
    permissoes: PERMISSOES_DEMO,
    podeAnexar: false,
    podeBaixar: false,
    podeDesfazerCampo: respId => respId === VOCE.id,
    podeSelecionar: false,
    prefetchDanfe: nada,
    setMenuCtx: nada,
    toggleOne: nada,
    user: { id: VOCE.id },
  }), [abrirNota, desfazer, naoEstaAqui, pedirAprovacao, toast, trocar]);

  return (
    <main className="min-h-[100dvh] px-4 pt-3 pb-[120px]">
      <CabecalhoObraCelular
        titulo={OBRA_DEMO.nome}
        subtitulo={OBRA_DEMO.subtitulo}
        voltar={{ aoTocar: () => naoEstaAqui('A lista de obras'), rotulo: 'Obras' }}
        aoAbrirMenu={() => naoEstaAqui('O menu da obra')}
        rotuloMenu="Mais opções da obra"
      />
      <VisoesObraCelular visao={visao} contagens={notas ? contagens : {}} aoMudar={v => { setVisao(v); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      <BuscaObraCelular valor={busca} aoMudar={setBusca} filtrosAtivos={0} aoAbrirFiltros={() => naoEstaAqui('Os filtros')} />
      <RotuloListaCelular texto={notas ? textoContagemLista(visao, visiveis.filter(n => !recolhendo.has(n.id)).length) : ' '} ordem={ordem} aoMudarOrdem={setOrdem} />
      {notas && (
        <div key={visao} className="lista-cartoes entra-escalonado space-y-2.5">
          {visiveis.map(nf => (
            <CartaoNF
              key={nf.id}
              nf={nf}
              ctx={ctx}
              abrindo={abrindo === nf.id}
              destacada={false}
              animacao={destaque === nf.id ? 'linha-destaque' : undefined}
              recolhendo={recolhendo.has(nf.id)}
            />
          ))}
          {visiveis.length === 0 && (
            <p className="pt-10 text-center text-[15px] text-[var(--ink-muted)]">
              {busca ? <>Nada encontrado para <span className="text-[var(--accent)]">“{busca}”</span></> : 'Nenhuma nota nesta visão.'}
            </p>
          )}
        </div>
      )}
      <AprovarDeslizeFolha
        aberta={folhaAberta}
        numeroNf={folha?.nf.numero_nf ?? null}
        razaoSocial={folha?.nf.razao_social ?? null}
        etapas={folha?.etapas ?? []}
        aoFechar={() => setFolhaAberta(false)}
        aoAprovar={(campo, presenca) => { setFolhaAberta(false); if (folha) aprovar(folha.nf, campo, presenca); }}
      />
      <BarraInferior aoTocar={rotulo => naoEstaAqui(rotulo === 'Escanear' ? 'O leitor de notas pela câmera' : `A tela ${rotulo}`)} />
    </main>
  );
}

export default function ObraCelularDemo() {
  return (
    <ToastProvider>
      <Tela />
    </ToastProvider>
  );
}
