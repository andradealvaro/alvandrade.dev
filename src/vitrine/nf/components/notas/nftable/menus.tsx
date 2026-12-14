'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Check, Clock, Paperclip, ExternalLink, Trash2, MoreVertical, FileCode2, Ban, ArrowRightLeft, PackageX, Bell, RotateCw } from 'lucide-react';
import { EVENTO_GIRAR_NOTA, EVENTO_LEMBRAR_NOTA, pedirNaTela } from '@/vitrine/nf/lib/utils/eventosNota';
import { podeGirar } from '@/vitrine/nf/lib/utils/girarPdf';
import { type NotaFiscal, type ResponsavelEscritorio, RESPONSAVEL_ESCRITORIO_LABELS } from '@/vitrine/nf/types';
import Tooltip from '@/vitrine/nf/components/ui/Tooltip';
import { abrirAnexoDaNota } from '@/vitrine/nf/lib/utils/abrirArquivoNota';
import { useToast } from '@/vitrine/nf/contexts/ToastContext';

export function ReclassificarMenu({
  atual,
  onPick,
  onClose,
  onFecharTeclado,
}: {
  atual: ResponsavelEscritorio;
  onPick: (novo: ResponsavelEscritorio) => void;
  onClose: () => void;
  onFecharTeclado: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);
  useMenuTeclado(ref, true, onFecharTeclado);

  return (
    <div
      ref={ref}
      role="menu"
      className="absolute z-40 top-full left-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl ring-1 ring-slate-200 dark:ring-slate-600 py-1 min-w-[160px]"
    >
      <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
        Reclassificar
      </div>
      {(['suprimentos', 'contratos', 'financeiro', 'rh', 'dispensado'] as ResponsavelEscritorio[]).map(opt => (
        <button
          key={opt}
          role="menuitem"
          tabIndex={-1}
          onClick={() => { if (opt !== atual) onPick(opt); onClose(); }}
          className={`w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 ${
            opt === atual ? 'text-slate-400 dark:text-slate-500 cursor-default' : 'text-slate-700 dark:text-slate-300'
          }`}
          disabled={opt === atual}
        >
          {opt === atual && (
            <Check className="w-3.5 h-3.5 text-blue-500" strokeWidth={3} />
          )}
          <span className={opt === atual ? '' : 'ml-[18px]'}>{RESPONSAVEL_ESCRITORIO_LABELS[opt]}</span>
        </button>
      ))}
    </div>
  );
}

// Menu "..." pras ações sem estado próprio (não mudam de aparência, não carregam contagem/cor) —
// Histórico, Sinalizar Alerta e Excluir. Deliberadamente FORA desse menu: Comentários (mostra
// contagem), Anexo e Comprovante de Pagamento (mudam de cor quando presentes) — esses continuam
// sempre visíveis na linha, porque escondê-los custaria a visibilidade de "olhar e já saber" que
// essas informações existem pra dar (pedido do usuário: reduzir ícones sem perder o que é útil
// ver de relance). Estado do menu isolado num componente próprio pra abrir/fechar uma linha não
// re-renderizar a tabela inteira (mesmo raciocínio de performance já documentado no componente pai).
// Item de menu com um "estado" visível (contagem, presença, cor) sem precisar de um botão fixo na
// linha — a informação continua acessível de relance (pelo ponto colorido) mesmo escondida atrás
// de 1 clique a mais (redesign 2026-08-14, pedido do usuário: linha tinha ~10 alvos clicáveis,
// "parecia software de 2005"). `pontoCor` null = sem indicador (estado neutro/vazio).
export function ItemMenu({
  icone: Icone, label, onClick, pontoCor, corTexto, danger, folha,
}: {
  icone: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
  label: string;
  onClick: () => void;
  pontoCor?: string | null;
  corTexto?: string;
  danger?: boolean;
  /** Linha grande de folha do celular (alvo de toque de 52 px, alcançável pelo Tab), em vez de item de menu suspenso. */
  folha?: boolean;
}) {
  if (folha) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full h-[52px] px-5 flex items-center gap-3.5 text-left text-[16px] active:bg-[var(--bg)] transition-colors ${danger ? 'text-[var(--danger-ink)]' : 'text-[var(--ink)]'}`}
      >
        <Icone className="w-5 h-5 shrink-0" strokeWidth={1.75} />
        <span className="flex-1 min-w-0 truncate">{label}</span>
        {pontoCor && <span className={`w-2 h-2 rounded-full shrink-0 ${pontoCor}`} aria-hidden />}
      </button>
    );
  }
  return (
    <button
      role="menuitem"
      tabIndex={-1}
      onClick={onClick}
      className={`w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 ${
        danger ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950'
          : `${corTexto ?? 'text-slate-700 dark:text-slate-300'} hover:bg-slate-50 dark:hover:bg-slate-700`
      }`}
    >
      <Icone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
      <span className="flex-1">{label}</span>
      {pontoCor && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${pontoCor}`} aria-hidden />}
    </button>
  );
}

// Achado de auditoria de acessibilidade 2026-09-10: os menus "..." (AcoesMenu, ReclassificarMenu)
// eram operáveis por teclado (Tab alcançava cada botão), mas sem semântica de menu — um leitor de
// tela ouvia uma lista solta de botões, não "menu com N itens". Navegação por seta + Escape
// devolvendo o foco pro gatilho, seguindo o padrão ARIA de menu (roving focus: só o item atual
// tem tabIndex 0/foco real, os outros ficam fora do Tab normal — por isso ItemMenu usa
// tabIndex={-1} e este hook move o foco neles diretamente via .focus()).
// Última forma de interação (teclado x mouse/toque), pra decidir onde pôr o foco ao abrir um menu.
let ultimaInteracaoTeclado = false;
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => { ultimaInteracaoTeclado = true; }, true);
  window.addEventListener('pointerdown', () => { ultimaInteracaoTeclado = false; }, true);
}

function useMenuTeclado(containerRef: React.RefObject<HTMLDivElement | null>, aberto: boolean, fechar: () => void) {
  useEffect(() => {
    if (!aberto) return;
    const container = containerRef.current;
    if (!container) return;
    const itens = () => Array.from(container.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])'));
    // Aberto pelo teclado: foco no 1º item (padrão ARIA). Aberto com o mouse (inclusive botão
    // direito): o .focus() no item fazia o navegador desenhar o contorno azul de foco no 1º item
    // sem motivo (achado do usuário 2026-10-23). Nesse caso o foco vai pro próprio menu, sem
    // contorno, e as setas continuam funcionando (atualIdx = -1 já é tratado abaixo).
    if (ultimaInteracaoTeclado) {
      itens()[0]?.focus();
    } else {
      if (!container.hasAttribute('tabindex')) container.tabIndex = -1;
      container.focus({ preventScroll: true });
    }

    function onKeyDown(e: KeyboardEvent) {
      const lista = itens();
      if (lista.length === 0) return;
      const atualIdx = lista.findIndex(el => el === document.activeElement);
      // Achado do Codex CLI: com atualIdx = -1 (nenhum item focado ainda — ex: o gatilho recebeu
      // foco de volta via Shift+Tab, mas continua dentro do mesmo container ref, então este
      // listener ainda escuta), o cálculo antigo (-1 - 1 + length) % length podia virar negativo
      // (módulo de número negativo em JS não "dá a volta" como em outras linguagens) e
      // lista[-1].focus() quebrava com TypeError. Trata a ausência de seleção explicitamente.
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        lista[atualIdx === -1 ? 0 : (atualIdx + 1) % lista.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        lista[atualIdx === -1 ? lista.length - 1 : (atualIdx - 1 + lista.length) % lista.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        lista[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        lista[lista.length - 1].focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        fechar();
      }
    }
    container.addEventListener('keydown', onKeyDown);
    return () => container.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);
}

// Todas as ações secundárias de uma NF, concentradas num único menu — só Ver/Baixar (coluna
// Arquivo) ficam fora, por serem as únicas usadas o tempo todo. O botão "⋮" ganha um ponto
// vermelho quando existe algo que pede atenção (alerta ativo ou revisão pendente) — assim, mesmo
// fechado, o menu não esconde por completo o que é urgente.
export const AcoesMenu = React.memo(function AcoesMenu({
  nf,
  podeAnexar,
  mostrarXmlOriginal,
  mostrarExcluir,
  mostrarMover,
  onXmlOriginal,
  onAnexar,
  onHistorico,
  onExcluir,
  onCancelar,
  onDispensar,
  onMover,
}: {
  nf: NotaFiscal;
  podeAnexar: boolean;
  mostrarXmlOriginal: boolean;
  mostrarExcluir: boolean;
  mostrarMover: boolean;
  onXmlOriginal: () => void;
  onAnexar: () => void;
  onHistorico: () => void;
  onExcluir: () => void;
  onCancelar: () => void;
  onDispensar: () => void;
  onMover: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);
  useMenuTeclado(ref, open, () => { setOpen(false); triggerRef.current?.focus(); });

  const pedeAtencao = nf.alerta_ativo || nf.status_extracao === 'revisao_necessaria' || nf.status_extracao === 'erro';

  function fechar(fn: () => void) {
    return () => { setOpen(false); fn(); };
  }

  return (
    <div ref={ref} className="relative">
      <Tooltip titulo="Ações" align="right">
        <button
          ref={triggerRef}
          onClick={() => setOpen(v => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="relative w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors"
          aria-label="Ações"
        >
          <MoreVertical className="w-4 h-4" strokeWidth={1.75} />
          {pedeAtencao && (
            <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" aria-hidden />
          )}
        </button>
      </Tooltip>
      {open && (
        <div role="menu" className="absolute z-40 top-full right-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl ring-1 ring-slate-200 dark:ring-slate-600 py-1 min-w-[200px]">
          <ItensAcoes
            nf={nf} podeAnexar={podeAnexar} mostrarXmlOriginal={mostrarXmlOriginal}
            mostrarExcluir={mostrarExcluir} mostrarMover={mostrarMover} fechar={fechar}
            onXmlOriginal={onXmlOriginal} onAnexar={onAnexar} onHistorico={onHistorico}
            onExcluir={onExcluir} onCancelar={onCancelar} onDispensar={onDispensar} onMover={onMover}
          />
        </div>
      )}
    </div>
  );
});

interface PropsItemDiaADia {
  nf: NotaFiscal;
  folha?: boolean;
  fechar: (fn: () => void) => () => void;
}

// "Girar a nota" e "Lembrar-me depois": os mesmos itens na obra e na Central. Avisam a tela por evento (eventosNota.ts).
export function ItemGirar({ nf, podeAnexar, folha, fechar }: PropsItemDiaADia & { podeAnexar: boolean }) {
  // Quem pode trocar o arquivo exibido é quem pode anexar (mesma regra do gatilho de permissão no banco).
  if (!podeAnexar || !podeGirar(nf)) return null;
  return <ItemMenu folha={folha} icone={RotateCw} label="Girar a nota" onClick={fechar(() => pedirNaTela(EVENTO_GIRAR_NOTA, nf))} />;
}

export function ItemLembrar({ nf, folha, fechar }: PropsItemDiaADia) {
  return <ItemMenu folha={folha} icone={Bell} label="Lembrar-me depois" onClick={fechar(() => pedirNaTela(EVENTO_LEMBRAR_NOTA, nf))} />;
}

// Itens do menu de ações de uma NF — compartilhado entre o botão "⋮" da linha (AcoesMenu) e o menu
// de clique direito na linha (MenuContextualNF), pra os dois nunca divergirem.
export function ItensAcoes({
  nf, podeAnexar, mostrarXmlOriginal, mostrarExcluir, mostrarMover, fechar,
  onXmlOriginal, onAnexar, onHistorico, onExcluir, onCancelar, onDispensar, onMover, folha,
}: {
  /** Mesmos itens, em linhas grandes para a folha "..." do cartão no celular. */
  folha?: boolean;
  nf: NotaFiscal;
  podeAnexar: boolean;
  mostrarXmlOriginal: boolean;
  mostrarExcluir: boolean;
  mostrarMover: boolean;
  fechar: (fn: () => void) => () => void;
  onXmlOriginal: () => void;
  onAnexar: () => void;
  onHistorico: () => void;
  onExcluir: () => void;
  onCancelar: () => void;
  onDispensar: () => void;
  onMover: () => void;
}) {
  const toast = useToast();
  return (
    <>
      {nf.anexo_complementar_path && (
        <ItemMenu folha={folha} icone={ExternalLink} label="Abrir anexo" onClick={fechar(() => {
          abrirAnexoDaNota(nf)
            .then(ok => { if (!ok) toast.error('Não foi possível abrir o anexo. Tente de novo.'); })
            .catch(e => console.error('[menus] abrir anexo:', e, { id: nf.id }));
        })} />
      )}
      {mostrarXmlOriginal && (
        <ItemMenu folha={folha} icone={FileCode2} label="Baixar XML original" onClick={fechar(onXmlOriginal)} />
      )}
      {podeAnexar && (
        <ItemMenu folha={folha}
          icone={Paperclip}
          label={nf.anexo_complementar_path ? 'Anexo complementar' : 'Anexar documento'}
          onClick={fechar(onAnexar)}
          pontoCor={nf.anexo_complementar_path ? 'bg-blue-500' : null}
        />
      )}
      <ItemGirar folha={folha} nf={nf} podeAnexar={podeAnexar} fechar={fechar} />
      <div className={folha ? "my-1 mx-5 border-t border-[var(--border)]" : "my-1 border-t border-slate-100 dark:border-slate-700"} />
      <ItemLembrar folha={folha} nf={nf} fechar={fechar} />
      <ItemMenu folha={folha} icone={Clock} label="Histórico" onClick={fechar(onHistorico)} />
      {mostrarMover && (
        <ItemMenu folha={folha} icone={ArrowRightLeft} label="Mover para outra obra" onClick={fechar(onMover)} />
      )}
      <ItemMenu folha={folha}
        icone={Ban}
        label={nf.cancelada ? 'Reativar nota' : 'Marcar como cancelada'}
        onClick={fechar(onCancelar)}
        danger={!nf.cancelada}
      />
      {mostrarExcluir && (
        <ItemMenu folha={folha}
          icone={PackageX}
          label={nf.dispensada ? 'Desfazer dispensa' : 'Marcar como dispensada'}
          onClick={fechar(onDispensar)}
        />
      )}
      {mostrarExcluir && (
        <ItemMenu folha={folha} icone={Trash2} label="Excluir" onClick={fechar(onExcluir)} danger />
      )}
    </>
  );
}

// Menu de clique direito numa linha da tabela (pedido do usuário 2026-10-22): mesmos itens do "⋮",
// aberto na posição do cursor (position: fixed, ajustado pra não vazar da tela). Fecha com clique
// fora, Esc, rolagem ou redimensionamento.
export function MenuContextualNF({
  x, y, onFechar, children,
}: { x: number; y: number; onFechar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    setPos({
      x: Math.max(8, Math.min(x, window.innerWidth - width - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - height - 8)),
    });
  }, [x, y]);
  useEffect(() => {
    function fora(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) onFechar(); }
    window.addEventListener('mousedown', fora);
    window.addEventListener('scroll', onFechar, { capture: true, passive: true });
    window.addEventListener('resize', onFechar);
    return () => {
      window.removeEventListener('mousedown', fora);
      window.removeEventListener('scroll', onFechar, { capture: true });
      window.removeEventListener('resize', onFechar);
    };
  }, [onFechar]);
  useMenuTeclado(ref, true, onFechar);
  return (
    <div
      ref={ref}
      role="menu"
      style={{ position: 'fixed', left: pos.x, top: pos.y }}
      className="z-[60] bg-white dark:bg-slate-800 rounded-lg shadow-xl ring-1 ring-slate-200 dark:ring-slate-600 py-1 min-w-[210px]"
    >
      {children}
    </div>
  );
}
