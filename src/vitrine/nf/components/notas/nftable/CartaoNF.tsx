'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, AlertTriangle, MessageCircle, PackageCheck, Plane, MoreHorizontal, Eye, Share2 } from 'lucide-react';
import { formatCurrency, formatNumeroNF } from '@/vitrine/nf/lib/utils/formatacao';
import type { NotaFiscal } from '@/vitrine/nf/types';
import { RESPONSAVEL_ESCRITORIO_LABELS } from '@/vitrine/nf/types';
import { ehPdfGeradoDeXml, notaProcessada } from '@/vitrine/nf/lib/notasQuery';
import { useDeslizar } from '@/vitrine/nf/hooks/useDeslizar';
import { vibrar } from '@/vitrine/nf/lib/utils/haptico';
import { dataCurta, etapasAprovaveis, etapasDoTrilho, pilulaVencimento, type CampoEtapa, type EtapaTrilho } from '@/vitrine/nf/lib/utils/obraCelular';
import { hojeVencimento } from '@/vitrine/nf/lib/utils/vencimento';
import { dataBR, dataEmissaoSuspeita, sugestoesDeData, ymdBrasilia } from '@/vitrine/nf/lib/utils/dataSuspeita';
import FolhaCelular from '@/vitrine/nf/components/ui/FolhaCelular';
import { BarrasEtapas, FolhaEtapa, type DetalhesEtapa } from '../obraCelular/TrilhoEtapas';
import { apoioDaBarra, diasParada, tomDaBarra } from '@/vitrine/nf/lib/utils/barrasEtapas';
import { ItensAcoes } from './menus';
import CorrigirDataFolha from './CorrigirDataFolha';
import { motivoCurto } from '@/vitrine/nf/lib/utils/motivoRevisao';
import type { ContextoLinha } from './tipos';

// Cartão de nota do celular (redesenho "Obra no celular v3", Figma aprovado em 2026-11-05). Três linhas, de cima para baixo: o
// fornecedor e o valor (o que a pessoa procura de olho), o número/emissão e a situação do vencimento, e o trilho das etapas com
// os ícones de recebido, alerta, comentários e mais ações. Tocar no cartão abre a nota; deslizar para a direita aprova pela
// Adm. de Obras e para a esquerda abre os comentários (atalhos: os botões continuam sendo o caminho principal).

const TOM_PILULA = {
  vencida: 'bg-[var(--danger-bg)] text-[var(--danger-ink)]',
  perto: 'bg-[var(--warning-bg)] text-[var(--warning-ink)]',
  longe: 'bg-[var(--bg)] text-[var(--ink-muted)]',
} as const;

const PILULA = 'inline-flex items-center h-6 px-2.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0';
// alvo-toque-v: 32 px de largura (os ícones se encostam) e 44 px de altura para o dedo (globals.css).
const ICONE_BTN = 'alvo-toque-v relative w-8 h-8 inline-flex items-center justify-center rounded-full text-[var(--ink-faint)] active:bg-[var(--bg)]';

export const CartaoNF = React.memo(function CartaoNF({ nf, ctx, abrindo = false, destacada, animacao, atrasoMs, recolhendo, dica, aoVerDica, modoSelecao = false, marcada = false, aoAlternarSelecao, aoIniciarSelecao }: {
  animacao?: 'linha-saindo' | 'linha-entrando' | 'linha-destaque';
  atrasoMs?: number;
  nf: NotaFiscal;
  ctx: ContextoLinha;
  /** A nota está sendo buscada para abrir: o cartão mostra na hora que o toque pegou (barra correndo embaixo). */
  abrindo?: boolean;
  destacada: boolean;
  /** Saindo da lista (aprovada pelo gesto e não pertence mais à visão): desliza para fora e o espaço se fecha. */
  recolhendo?: boolean;
  /** Primeiro cartão na primeira visita: anda sozinho para mostrar que dá para deslizar (uma vez por aparelho). */
  dica?: boolean;
  /** A dica terminou (quem chama guarda no aparelho para não repetir). */
  aoVerDica?: () => void;
  /** Edição em massa: com o modo ligado, tocar no cartão marca/desmarca (nada mais age: nem abrir, nem deslizar). */
  modoSelecao?: boolean;
  marcada?: boolean;
  aoAlternarSelecao?: (id: string) => void;
  /** Liga o modo de seleção já com esta nota marcada (item "Selecionar" do menu "..."). Sem ele o item não aparece. */
  aoIniciarSelecao?: (nf: NotaFiscal) => void;
}) {
  const { engenhariaAtiva, handleCompartilhar, handleDownloadXmlOriginal, handleViewOnline, ocultarMedicao, onAlerta, onAnexar, onCancelar, onConfirmarRevisao, onResolverData, onDesfazer, onDispensar, onExcluir, onHistorico, onMover, onObservacoes, onRevisar, onStatusClick, onAprovarRapido, permissoes, podeAnexar, podeDesfazerCampo, user } = ctx;
  const hoje = hojeVencimento();
  const etapas = useMemo(
    () => etapasDoTrilho(nf, { engenhariaAtiva: !!engenhariaAtiva, mostrarMedicao: !ocultarMedicao }),
    [nf, engenhariaAtiva, ocultarMedicao],
  );
  const resp = nf.responsavel_escritorio;
  const podeEscritorio = resp === 'suprimentos' ? !!permissoes?.pode_processar_suprimentos
    : resp === 'contratos' ? !!permissoes?.pode_processar_contratos
      : resp === 'financeiro' ? !!permissoes?.pode_processar_financeiro
        : resp === 'rh' ? !!permissoes?.pode_processar_rh : false;
  // O deslize para aprovar abre uma folha que pergunta a etapa e o CNO/endereço (nunca aprova direto). Só liga para quem tem
  // pelo menos uma etapa que falta e que pode aprovar.
  const aprovaveis = useMemo(() => etapasAprovaveis(etapas, {
    status_proc_obra: !!permissoes?.pode_alterar_status_obra,
    status_proc_engenharia: !!permissoes?.pode_alterar_status_engenharia && !!engenhariaAtiva,
    status_proc_escritorio: podeEscritorio,
    status_medicao: !!permissoes?.pode_alterar_status_medicao,
  }), [etapas, permissoes, engenhariaAtiva, podeEscritorio]);
  const desl = useDeslizar({
    podeDireita: aprovaveis.length > 0 && !modoSelecao,
    podeEsquerda: !modoSelecao,
    aoDireita: () => { vibrar('sucesso'); if (onAprovarRapido) onAprovarRapido(nf, aprovaveis); else onStatusClick(nf, aprovaveis[0]); },
    aoEsquerda: () => { vibrar('toque'); onObservacoes(nf); },
  });

  // Dica do deslizar: para a direita (Aprovar) quando a pessoa pode aprovar algo nesta nota; senão para a esquerda (Comentar).
  const ladoDica = dica ? (aprovaveis.length > 0 ? 'direita' : 'esquerda') : null;
  const [dicaAtiva, setDicaAtiva] = useState(false);
  const cartaoRef = useRef<HTMLDivElement>(null);
  const aoVerDicaRef = useRef(aoVerDica);
  aoVerDicaRef.current = aoVerDica;
  const encerrarDica = useCallback(() => {
    setDicaAtiva(false);
    aoVerDicaRef.current?.();
  }, []);
  useEffect(() => {
    if (!ladoDica) return;
    const el = cartaoRef.current;
    let fim: number | undefined;
    let observador: IntersectionObserver | undefined;
    // A dica só roda (e só conta como vista) com o cartão realmente na tela e a aba à vista: com uma folha por cima, a aba em
    // segundo plano ou o cartão fora da tela, ela espera e o aparelho vê da próxima vez.
    const iniciar = () => {
      if (fim !== undefined) return;
      setDicaAtiva(true);
      // Atraso (800 ms) + movimento (1,5 s) + folga: encerra mesmo se o evento de fim da animação não vier.
      fim = window.setTimeout(encerrarDica, 2600);
    };
    if (el && typeof IntersectionObserver !== 'undefined') {
      observador = new IntersectionObserver(entradas => {
        if (entradas.some(e => e.isIntersecting && e.intersectionRatio >= 0.6) && document.visibilityState === 'visible' && !document.querySelector('[role="dialog"]')) {
          observador?.disconnect();
          iniciar();
        }
      }, { threshold: [0.6] });
      observador.observe(el);
    }
    return () => { observador?.disconnect(); if (fim !== undefined) window.clearTimeout(fim); setDicaAtiva(false); };
  }, [ladoDica, encerrarDica]);

  const pilula = !nf.cancelada && !nf.dispensada && !notaProcessada(nf) ? pilulaVencimento(nf.data_vencimento, hoje) : null;

  const detalhesDe = useCallback((campo: CampoEtapa): DetalhesEtapa => {
    if (campo === 'status_proc_obra') return {
      responsavel: nf.resp_obra_profile?.nome, data: nf.data_proc_obra, comoEnviada: nf.como_nota_foi_enviada, aguardando: 'Adm. de Obras',
      podeAlterar: !!permissoes?.pode_alterar_status_obra, podeDesfazer: podeDesfazerCampo(nf.resp_proc_obra),
    };
    if (campo === 'status_proc_engenharia') return {
      responsavel: nf.resp_engenharia_profile?.nome, data: nf.data_proc_engenharia, aguardando: 'Engenharia',
      podeAlterar: !!permissoes?.pode_alterar_status_engenharia && !!engenhariaAtiva, podeDesfazer: podeDesfazerCampo(nf.resp_proc_engenharia),
    };
    if (campo === 'status_medicao') return {
      responsavel: nf.resp_medicao_profile?.nome, data: nf.data_medicao, aguardando: 'Medição',
      podeAlterar: !!permissoes?.pode_alterar_status_medicao, podeDesfazer: podeDesfazerCampo(nf.resp_medicao),
    };
    return {
      responsavel: nf.resp_escritorio_profile?.nome, data: nf.data_proc_escritorio,
      aguardando: resp && resp !== 'dispensado' ? RESPONSAVEL_ESCRITORIO_LABELS[resp] : 'Escritório',
      podeAlterar: podeEscritorio,
      podeDesfazer: !!permissoes?.is_admin || (!!user?.id && nf.resp_proc_escritorio === user.id),
    };
  }, [nf, permissoes, podeDesfazerCampo, engenhariaAtiva, podeEscritorio, resp, user?.id]);

  // Cor e texto de cada barra (regras em lib/utils/barrasEtapas.ts, testadas): a etapa atual fica âmbar com alerta e vermelha se venceu.
  const barras = useMemo(() => {
    const venc = pilula?.tom === 'vencida';
    const parada = diasParada(nf.created_at, Date.now());
    const tons = etapas.map(e => tomDaBarra(e.estado, { alerta: !!nf.alerta_ativo, vencida: venc }));
    const apoios = etapas.map((e, i) => {
      const d = detalhesDe(e.campo);
      return apoioDaBarra({ etapa: e, anterior: i > 0 ? etapas[i - 1] : null, responsavel: d.responsavel, data: d.data, aguardando: d.aguardando, tom: tons[i], alertaMensagem: nf.alerta_mensagem, diasParada: parada });
    });
    return { tons, apoios };
  }, [etapas, nf, pilula?.tom, detalhesDe]);

  // Folhas do cartão (detalhes de uma etapa e "..."): o conteúdo fica guardado depois de fechar, para a folha descer com ele.
  const [etapaAberta, setEtapaAberta] = useState<{ etapa: EtapaTrilho; detalhes: DetalhesEtapa } | null>(null);
  const [folhaEtapa, setFolhaEtapa] = useState(false);
  const [folhaAcoes, setFolhaAcoes] = useState(false);
  // As duas folhas só entram na árvore depois da primeira abertura: numa lista longa, cada cartão carregava as duas fechadas.
  const [acoesMontadas, setAcoesMontadas] = useState(false);
  const abrirAcoes = useCallback(() => { setAcoesMontadas(true); setFolhaAcoes(true); }, []);
  const fecharEtapa = useCallback(() => setFolhaEtapa(false), []);
  const fecharAcoes = useCallback(() => setFolhaAcoes(false), []);

  function tocarEtapa(e: EtapaTrilho) {
    const detalhes = detalhesDe(e.campo);
    // O caminho curto: etapa que falta e que a pessoa pode aprovar abre direto a janela de aprovação de sempre.
    if ((e.estado === 'atual' || e.estado === 'pendente') && detalhes.podeAlterar) {
      vibrar('toque');
      onStatusClick(nf, e.campo);
      return;
    }
    setEtapaAberta({ etapa: e, detalhes });
    setFolhaEtapa(true);
  }

  function abrirNota(ev: React.MouseEvent<HTMLElement>) {
    if (modoSelecao) return; // quem trata o toque é o botão que cobre o cartão
    if (desl.foiDeslize()) return;
    if ((ev.target as HTMLElement).closest('button, a, input, [role="menu"]')) return;
    handleViewOnline(nf);
  }

  const qtdComentarios = nf.observacoes?.[0]?.count ?? 0;
  const precisaRevisar = nf.status_extracao === 'revisao_necessaria' || nf.status_extracao === 'erro';
  // Data de emissão com ano suspeito (par da regra da leitura): o cartão pergunta na hora, com a data provável já à mão.
  // Só aparece para quem pode editar campos; sem isso (ou sem o handler, como na Central) ficam os botões de sempre.
  const dataSuspeita = !!onResolverData && !!permissoes?.pode_editar_campos_nf && dataEmissaoSuspeita(nf);
  const sugestaoData = useMemo(
    () => (dataSuspeita && nf.data_emissao ? sugestoesDeData(nf.data_emissao.slice(0, 10), ymdBrasilia(nf.created_at))[0] ?? null : null),
    [dataSuspeita, nf.data_emissao, nf.created_at],
  );
  const [folhaData, setFolhaData] = useState(false);
  const [dataMontada, setDataMontada] = useState(false);
  const abrirData = useCallback(() => { setDataMontada(true); setFolhaData(true); }, []);
  const fecharData = useCallback(() => setFolhaData(false), []);
  // Enquanto a gravação não volta, os dois botões ficam parados: um segundo toque não pode virar um segundo pedido (que voltaria "zero linhas").
  const [resolvendoData, setResolvendoData] = useState(false);
  const confirmarDataLida = useCallback(() => {
    if (!onResolverData || resolvendoData) return;
    setResolvendoData(true);
    onResolverData(nf, null).catch(e => console.error('[CartaoNF] confirmarDataLida:', e, { nfId: nf.id })).finally(() => setResolvendoData(false));
  }, [onResolverData, nf, resolvendoData]);
  const classeAnimacao = animacao === 'linha-destaque' ? 'cartao-destaque' : animacao;
  const deslocamento = recolhendo ? 0 : desl.deslocamento;
  const mostrarVerde = recolhendo || deslocamento > 0 || (dicaAtiva && ladoDica === 'direita');
  const mostrarAzul = deslocamento < 0 || (dicaAtiva && ladoDica === 'esquerda');

  return (
    <div className="cartao-recolhe" data-saindo={recolhendo ? 'true' : undefined}>
      <div>
        <div
          ref={cartaoRef}
          // Origem da transição "cartão vira nota" (transicaoNota.ts acha o cartão por aqui).
          data-nf-id={nf.id}
          data-abrindo={abrindo ? 'true' : undefined}
          data-nf-destacada={destacada ? 'true' : undefined}
          style={animacao ? { animationDelay: `${atrasoMs ?? 0}ms` } : undefined}
          className={`${classeAnimacao ?? ''} relative rounded-[18px] overflow-hidden`}
        >
          {/* Fundo do gesto: acende conforme o cartão anda; o ícone cresce com um pulinho ao passar do ponto de disparo. */}
          {mostrarVerde && (
            <div aria-hidden className="absolute inset-0 flex items-center gap-2 pl-6 bg-[#10B981] text-white text-[15px] font-semibold" style={{ opacity: recolhendo || dicaAtiva ? 1 : Math.min(1, 0.35 + deslocamento / 90) }}>
              <Check className="w-[22px] h-[22px] transition-[scale] duration-300 ease-[var(--mola)]" style={{ scale: desl.armado || recolhendo ? '1.15' : '0.85' }} strokeWidth={2.75} /> Aprovar
            </div>
          )}
          {mostrarAzul && (
            <div aria-hidden className="absolute inset-0 flex items-center justify-end gap-2 pr-6 bg-[var(--accent)] text-white text-[15px] font-semibold" style={{ opacity: dicaAtiva ? 1 : Math.min(1, 0.35 - deslocamento / 90) }}>
              Comentar <MessageCircle className="w-[22px] h-[22px] transition-[scale] duration-300 ease-[var(--mola)]" style={{ scale: desl.armado ? '1.15' : '0.85' }} strokeWidth={2} />
            </div>
          )}
          <div
            {...desl.handlers}
            onPointerDownCapture={dicaAtiva ? encerrarDica : undefined}
            onAnimationEnd={e => { if (e.target === e.currentTarget && e.animationName.startsWith('nfpDica')) encerrarDica(); }}
            onClick={abrirNota}
            style={{
              transform: recolhendo ? 'translateX(calc(100% + 24px))' : deslocamento ? `translateX(${deslocamento}px)` : undefined,
              // O afundar do toque (scale, globals.css) entra junto: a transição inline substituiria a da folha de estilo.
              transition: recolhendo ? 'transform 300ms var(--ease-saida) 140ms'
                : desl.solto ? 'transform 420ms var(--mola-suave), scale 240ms var(--mola), opacity 200ms ease-out' : 'none',
              touchAction: 'pan-y',
            }}
            className={`cartao-nota ${dicaAtiva ? `cartao-dica-${ladoDica}` : ''} relative rounded-[18px] px-[15px] pt-[14px] pb-[13px] border cursor-pointer ${modoSelecao && marcada ? 'bg-[var(--accent-soft)] border-[var(--accent)] border-2 -m-px' : 'bg-[var(--surface)] border-[var(--border)]'} ${modoSelecao ? 'pl-[48px]' : ''} ${nf.cancelada ? 'opacity-[0.72]' : ''} ${destacada ? 'ring-2 ring-blue-500/50' : ''}`}
          >
            {/* Modo de seleção: a bolinha marca o estado e um botão do tamanho do cartão leva TODOS os toques (nenhum botão de dentro age). */}
            {modoSelecao && (
              <>
                <span aria-hidden className={`absolute left-[14px] top-[16px] flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 ${marcada ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)] bg-[var(--surface)] text-transparent'}`}>
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={marcada}
                  aria-label={`Selecionar a NF ${formatNumeroNF(nf.numero_nf) || 'sem número'} de ${nf.razao_social ?? 'fornecedor sem nome'}`}
                  onClick={() => { vibrar('toque'); aoAlternarSelecao?.(nf.id); }}
                  className="absolute inset-0 z-10 rounded-[18px]"
                />
              </>
            )}
            {/* 1: fornecedor (até 2 linhas: o nome inteiro importa mais que caber numa linha, pedido antigo) e valor */}
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => handleViewOnline(nf)}
                aria-label={`Abrir a NF ${formatNumeroNF(nf.numero_nf)} de ${nf.razao_social ?? 'fornecedor sem nome'}`}
                className={`min-w-0 flex-1 text-left text-[15px] leading-5 font-semibold text-[var(--ink)] line-clamp-2 break-words ${nf.cancelada ? 'line-through decoration-[var(--ink-faint)]' : ''}`}
              >
                {nf.razao_social || 'Fornecedor sem nome'}
              </button>
              <span className="text-[15px] leading-5 font-semibold tabular-nums text-[var(--ink)] shrink-0">
                {nf.valor_bruto != null ? formatCurrency(nf.valor_bruto) : '—'}
              </span>
            </div>

            {/* 2: número, emissão e a situação (vencimento, cancelada ou dispensada) */}
            <div className="mt-2 flex items-center justify-between gap-3 min-h-6">
              <span className="min-w-0 truncate text-[13px] text-[var(--ink-muted)] tabular-nums">
                NF {formatNumeroNF(nf.numero_nf) || '—'}{nf.data_emissao ? <> · {dataSuspeita ? <span className="font-semibold text-[var(--warning-ink)]">{dataBR(nf.data_emissao)}</span> : dataCurta(nf.data_emissao, hoje)}</> : ''}
              </span>
              {nf.cancelada ? <span className={`${PILULA} ${TOM_PILULA.vencida}`}>Cancelada</span>
                : nf.dispensada ? <span className={`${PILULA} ${TOM_PILULA.longe}`}>Dispensada</span>
                  : pilula ? <span className={`${PILULA} ${TOM_PILULA[pilula.tom]}`}>{pilula.texto}</span>
                    : null}
            </div>

            {precisaRevisar && dataSuspeita && (
              <div className="mt-2.5 rounded-xl bg-[var(--warning-bg)] p-2.5">
                <p className="flex items-start gap-2 text-[13px] leading-[18px] text-[var(--warning-ink)]">
                  <AlertTriangle className="mt-px h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                  <span>Emissão em <span className="tabular-nums font-semibold">{dataBR(nf.data_emissao)}</span>: o ano parece errado.</span>
                </p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={abrirData} disabled={resolvendoData} className="alvo-toque-v relative h-9 min-w-0 flex-1 rounded-lg bg-[var(--accent)] px-3 text-[14px] font-semibold text-white">
                    {sugestaoData ? `Corrigir para ${dataBR(sugestaoData)}` : 'Corrigir a data'}
                  </button>
                  <button type="button" onClick={confirmarDataLida} disabled={resolvendoData} className="alvo-toque-v relative h-9 shrink-0 rounded-lg border border-[var(--warning-ink)]/40 bg-[var(--surface)] px-3 text-[14px] font-semibold text-[var(--warning-ink)]">
                    Está certa
                  </button>
                </div>
                <button type="button" onClick={() => onRevisar(nf)} className="alvo-toque-v relative mt-1.5 h-8 text-[13px] font-semibold text-[var(--warning-ink)] underline underline-offset-2">
                  Conferir no documento
                </button>
              </div>
            )}
            {precisaRevisar && !dataSuspeita && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {/* O motivo em poucas palavras: dá para saber o que conferir sem abrir a nota (texto completo na tela Revisar). */}
                <p className="w-full text-[13px] leading-[18px] text-[var(--warning-ink)]">{motivoCurto(nf.motivo_revisao, nf.status_extracao)}</p>
                <button type="button" onClick={() => onRevisar(nf)} className="alvo-toque-v relative inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[var(--warning-bg)] text-[var(--warning-ink)] text-[13px] font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2} />
                  {nf.status_extracao === 'erro' ? 'Leitura falhou: revisar' : 'Revisar dados'}
                </button>
                {permissoes?.pode_editar_campos_nf && (
                  <button type="button" onClick={() => onConfirmarRevisao(nf)} className="alvo-toque-v relative inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[var(--bg)] text-[var(--ink)] text-[13px] font-medium">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} /> Está certo
                  </button>
                )}
              </div>
            )}

            {/* 3: etapas e ícones */}
            <div className="mt-3"><BarrasEtapas etapas={etapas} tons={barras.tons} apoios={barras.apoios} aoTocar={tocarEtapa} /></div>
            <div className="mt-1 flex items-center justify-end gap-2">
              <div className="flex items-center -mr-1.5 shrink-0">
                {nf.recebimento_em && (
                  <span className={ICONE_BTN} role="img" aria-label="Material recebido">
                    <PackageCheck className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </span>
                )}
                {nf.cartao_corporativo && (
                  <span className={`${ICONE_BTN} text-[10px] font-bold tracking-wide`} role="img" aria-label="Cartão corporativo">CORP</span>
                )}
                {nf.paytrack && (
                  <span className={ICONE_BTN} role="img" aria-label="Paytrack">
                    <Plane className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </span>
                )}
                {nf.alerta_ativo && (
                  <button type="button" onClick={() => onAlerta(nf)} aria-label="Ver o alerta da nota" className={`${ICONE_BTN} !text-[var(--danger-ink)]`}>
                    <AlertTriangle className="w-[17px] h-[17px]" strokeWidth={2} />
                  </button>
                )}
                <button type="button" onClick={() => onObservacoes(nf)} aria-label={qtdComentarios > 0 ? `Comentários (${qtdComentarios})` : 'Comentários'} className={ICONE_BTN}>
                  <MessageCircle className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  {qtdComentarios > 0 && <span className="absolute top-[7px] right-[6px] w-[7px] h-[7px] rounded-full bg-[var(--accent)] ring-2 ring-[var(--surface)]" aria-hidden />}
                </button>
                <button type="button" onClick={abrirAcoes} aria-label="Mais ações da nota" aria-haspopup="dialog" className={ICONE_BTN}>
                  <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {dataMontada && onResolverData && <CorrigirDataFolha
        aberta={folhaData}
        aoFechar={fecharData}
        nf={nf}
        aoSalvar={d => onResolverData(nf, d)}
      />}

      {etapaAberta && <FolhaEtapa
        aberta={folhaEtapa}
        etapa={etapaAberta?.etapa ?? null}
        detalhes={etapaAberta?.detalhes ?? null}
        aoFechar={fecharEtapa}
        aoAprovar={() => { setFolhaEtapa(false); if (etapaAberta) onStatusClick(nf, etapaAberta.etapa.campo); }}
        aoDesfazer={() => { setFolhaEtapa(false); if (etapaAberta) onDesfazer(nf, etapaAberta.etapa.campo, 'realizado'); }}
      />}

      {acoesMontadas && <FolhaCelular
        aberta={folhaAcoes}
        aoFechar={fecharAcoes}
        rotulo={`Ações da NF ${formatNumeroNF(nf.numero_nf)}`}
        titulo={<span className="block truncate max-w-[70vw]">NF {formatNumeroNF(nf.numero_nf) || '—'}</span>}
      >
        <p className="px-5 -mt-0.5 pb-2 text-[14px] text-[var(--ink-muted)] truncate">{nf.razao_social || 'Fornecedor sem nome'}</p>
        <button type="button" onClick={() => { setFolhaAcoes(false); handleViewOnline(nf); }} className="w-full h-[52px] px-5 flex items-center gap-3.5 text-left text-[16px] text-[var(--ink)] active:bg-[var(--bg)] transition-colors">
          <Eye className="w-5 h-5 shrink-0" strokeWidth={1.75} /> Ver a nota
        </button>
        <button type="button" onClick={() => { setFolhaAcoes(false); handleCompartilhar(nf); }} className="w-full h-[52px] px-5 flex items-center gap-3.5 text-left text-[16px] text-[var(--ink)] active:bg-[var(--bg)] transition-colors">
          <Share2 className="w-5 h-5 shrink-0" strokeWidth={1.75} /> Compartilhar o PDF
        </button>
        <button type="button" onClick={() => { setFolhaAcoes(false); onObservacoes(nf); }} className="w-full h-[52px] px-5 flex items-center gap-3.5 text-left text-[16px] text-[var(--ink)] active:bg-[var(--bg)] transition-colors">
          <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={1.75} /> Comentários{qtdComentarios > 0 ? ` (${qtdComentarios})` : ''}
        </button>
        {nf.alerta_ativo && (
          <button type="button" onClick={() => { setFolhaAcoes(false); onAlerta(nf); }} className="w-full h-[52px] px-5 flex items-center gap-3.5 text-left text-[16px] text-[var(--danger-ink)] active:bg-[var(--bg)] transition-colors">
            <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={1.75} /> Ver o alerta
          </button>
        )}
        {aoIniciarSelecao && (
          <button type="button" onClick={() => { setFolhaAcoes(false); vibrar('toque'); aoIniciarSelecao(nf); }} className="w-full h-[52px] px-5 flex items-center gap-3.5 text-left text-[16px] text-[var(--ink)] active:bg-[var(--bg)] transition-colors">
            <Check className="w-5 h-5 shrink-0" strokeWidth={1.75} /> Selecionar notas
          </button>
        )}
        <ItensAcoes
          folha
          nf={nf}
          podeAnexar={podeAnexar}
          mostrarXmlOriginal={ehPdfGeradoDeXml(nf)}
          mostrarExcluir={!!permissoes?.pode_excluir_nf}
          mostrarMover={!!permissoes?.is_admin || !!permissoes?.pode_mover_nf_obra}
          fechar={fn => () => { setFolhaAcoes(false); fn(); }}
          onXmlOriginal={() => handleDownloadXmlOriginal(nf)}
          onAnexar={() => onAnexar(nf)}
          onHistorico={() => onHistorico(nf)}
          onExcluir={() => onExcluir(nf)}
          onCancelar={() => onCancelar(nf)}
          onDispensar={() => onDispensar(nf)}
          onMover={() => onMover(nf)}
        />
      </FolhaCelular>}
    </div>
  );
});
