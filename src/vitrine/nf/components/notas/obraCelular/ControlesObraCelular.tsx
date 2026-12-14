'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, ChevronLeft, MoreHorizontal, Search, SlidersHorizontal, X } from 'lucide-react';
import FolhaCelular from '@/vitrine/nf/components/ui/FolhaCelular';
import NumeroAnimado from '@/vitrine/nf/components/ui/NumeroAnimado';
import { vibrar } from '@/vitrine/nf/lib/utils/haptico';
import { ORDENS_CELULAR, VISOES_OBRA, ordemPorValor, type OrdemCelular, type VisaoObra } from '@/vitrine/nf/lib/utils/obraCelular';

// Topo da tela da obra no celular (Figma "Obra no celular v3"): barra de navegação (voltar, buscar no sistema, "..."), título
// grande que encolhe para a barra ao rolar, chips de visão com a contagem, busca + botão de filtros e a linha "18 notas para
// processar · Mais antigas primeiro". Tudo `md:hidden`: o computador continua com o cabeçalho e a barra de ferramentas de sempre.

const CLASSE_VOLTAR = 'relative z-10 -ml-2 h-11 pl-1 pr-3 inline-flex items-center gap-0.5 text-[17px] font-medium text-[var(--accent)] rounded-xl active:opacity-60';
const BOTAO_REDONDO = 'w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)] shadow-[0_1px_2px_rgba(16,24,64,0.05)]';

export function CabecalhoObraCelular({ titulo, subtitulo, rolagemRef, aoAbrirMenu, voltar = { href: '/obras', rotulo: 'Obras' }, rotuloTopo, rotuloMenu = 'Mais opções' }: {
  titulo: string;
  subtitulo: string;
  /** Área que rola (o <main> da obra). Sem ela, a própria página (telas que rolam a janela, como Obras e Central). */
  rolagemRef?: React.RefObject<HTMLElement | null>;
  aoAbrirMenu: () => void;
  /** Link ou ação de voltar no canto esquerdo. null = tela de primeiro nível (Obras, Central): no lugar dele vai rotuloTopo. */
  voltar?: { href?: string; aoTocar?: () => void; rotulo: string } | null;
  rotuloTopo?: string;
  /** Nome do botão "..." para o leitor de tela. */
  rotuloMenu?: string;
}) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  // O título grande saiu por baixo da barra: ela ganha fundo translúcido, linha fina e o nome da obra no meio (como no iOS).
  const [compacto, setCompacto] = useState(false);
  useEffect(() => {
    const alvo = tituloRef.current;
    if (!alvo || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setCompacto(!e.isIntersecting), {
      root: rolagemRef?.current ?? null, rootMargin: '-52px 0px 0px 0px', threshold: 0,
    });
    obs.observe(alvo);
    return () => obs.disconnect();
  }, [rolagemRef]);

  return (
    <>
      <div
        className="md:hidden sticky top-0 z-30 -mx-4 px-4 transition-[background-color,box-shadow,backdrop-filter] duration-200"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          backgroundColor: compacto ? 'color-mix(in srgb, var(--bg) 84%, transparent)' : 'var(--bg)',
          backdropFilter: compacto ? 'saturate(1.6) blur(18px)' : undefined,
          WebkitBackdropFilter: compacto ? 'saturate(1.6) blur(18px)' : undefined,
          boxShadow: compacto ? '0 1px 0 var(--border)' : undefined,
        }}
      >
        <div className="relative h-[52px] flex items-center">
          {voltar?.href ? (
            <Link href={voltar.href} className={CLASSE_VOLTAR}>
              <ChevronLeft className="w-6 h-6" strokeWidth={2.25} />
              {voltar.rotulo}
            </Link>
          ) : voltar?.aoTocar ? (
            <button type="button" onClick={voltar.aoTocar} className={CLASSE_VOLTAR}>
              <ChevronLeft className="w-6 h-6" strokeWidth={2.25} />
              {voltar.rotulo}
            </button>
          ) : (
            <span className={`relative z-10 text-[15px] font-medium text-[var(--ink-muted)] transition-opacity duration-200 ${compacto ? 'opacity-0' : 'opacity-100'}`}>{rotuloTopo}</span>
          )}
          <p
            aria-hidden
            className={`absolute left-1/2 top-1/2 max-w-[46%] truncate text-[16px] font-semibold text-[var(--ink)] -translate-x-1/2 transition-[opacity,translate] duration-200 ${compacto ? 'opacity-100 -translate-y-1/2' : 'opacity-0 -translate-y-[30%]'}`}
          >
            {titulo}
          </p>
          <div className="relative z-10 ml-auto flex items-center gap-2">
            <button type="button" onClick={() => window.dispatchEvent(new Event('nfp-abrir-busca'))} aria-label="Buscar no sistema" className={BOTAO_REDONDO}>
              <Search className="w-5 h-5" strokeWidth={2} />
            </button>
            <button type="button" onClick={aoAbrirMenu} aria-label={rotuloMenu} aria-haspopup="dialog" className={BOTAO_REDONDO}>
              <MoreHorizontal className="w-5 h-5" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </div>
      <div className="md:hidden pt-1.5">
        <h1 ref={tituloRef} className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.6px] text-[var(--ink)] line-clamp-2 break-words">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-[14px] leading-[18px] text-[var(--ink-muted)] tabular-nums">{subtitulo}</p>}
      </div>
    </>
  );
}

export function VisoesObraCelular({ visao, contagens, aoMudar }: {
  /** null: nenhuma marcada (a lista mostra uma nota aberta pela Central). */
  visao: VisaoObra | null;
  contagens: Partial<Record<VisaoObra, number | null>>;
  aoMudar: (v: VisaoObra) => void;
}) {
  const refs = useRef<Partial<Record<VisaoObra, HTMLButtonElement | null>>>({});
  // A visão escolhida sempre à vista (a última, "Aprovadas", começa meio cortada de propósito: mostra que dá para rolar).
  useEffect(() => {
    if (visao) refs.current[visao]?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  }, [visao]);
  return (
    <div role="tablist" aria-label="Quais notas mostrar" className="md:hidden -mx-4 mt-[18px] px-4 flex gap-2 overflow-x-auto sem-barra-rolagem scroll-px-4">
      {VISOES_OBRA.map(v => {
        const ativa = v.valor === visao;
        const n = contagens[v.valor];
        return (
          <button
            key={v.valor}
            ref={el => { refs.current[v.valor] = el; }}
            type="button"
            role="tab"
            aria-selected={ativa}
            onClick={() => { if (!ativa) { vibrar('toque'); aoMudar(v.valor); } }}
            className={`shrink-0 h-9 pl-[15px] pr-[14px] rounded-full inline-flex items-center gap-1.5 border text-[14px] transition-[background-color,border-color,color] duration-200 ${
              ativa
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)] font-medium'
            }`}
          >
            {v.rotulo}
            {typeof n === 'number' && (
              <span className={`text-[13px] font-semibold tabular-nums ${ativa ? '' : v.valor === 'alertas' && n > 0 ? 'text-[var(--danger-ink)]' : 'text-[var(--ink-muted)]'}`}>
                <NumeroAnimado valor={n} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function BuscaObraCelular({ valor, aoMudar, filtrosAtivos, aoAbrirFiltros, aoFocar, aoSair, aoEnter, aoTeclar, aoColar }: {
  /** Termos em etiqueta: Backspace no campo vazio tira o último e colar uma lista cria várias. */
  aoTeclar?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  aoColar?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  valor: string;
  aoMudar: (v: string) => void;
  filtrosAtivos: number;
  aoAbrirFiltros: () => void;
  /** Busca que entende frase: o campo avisa quando ganha e perde o foco (a prévia "Entendi assim" só aparece com ele). */
  aoFocar?: () => void;
  aoSair?: () => void;
  /** Enter ("Buscar" do teclado): aplica a frase entendida, se houver. */
  aoEnter?: () => void;
}) {
  const campo = useRef<HTMLInputElement>(null);
  return (
    <div className="md:hidden mt-3 flex items-center gap-2">
      <div className="relative flex-1 min-w-0">
        <Search className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--ink-faint)]" strokeWidth={2} aria-hidden />
        <input
          ref={campo}
          type="search"
          enterKeyHint="search"
          value={valor}
          onChange={e => aoMudar(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { aoEnter?.(); campo.current?.blur(); } else aoTeclar?.(e); }}
          onPaste={aoColar}
          onFocus={aoFocar}
          onBlur={aoSair}
          placeholder="NF, fornecedor ou CNPJ"
          aria-label="Buscar NF, fornecedor ou CNPJ"
          className="w-full h-11 rounded-[14px] bg-[var(--surface)] border border-[var(--border)] pl-[40px] pr-10 text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--accent)] focus:shadow-[0_0_0_4px_var(--accent-soft)] [&::-webkit-search-cancel-button]:hidden"
        />
        {valor && (
          <button
            type="button"
            onClick={() => { aoMudar(''); campo.current?.focus(); }}
            aria-label="Limpar a busca"
            className="alvo-toque absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-full text-[var(--ink-faint)] active:bg-[var(--bg)]"
          >
            <span className="w-[18px] h-[18px] rounded-full bg-[var(--ink-faint)] text-[var(--surface)] inline-flex items-center justify-center">
              <X className="w-3 h-3" strokeWidth={3} />
            </span>
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={aoAbrirFiltros}
        aria-label={filtrosAtivos > 0 ? `Filtros (${filtrosAtivos} ligado${filtrosAtivos === 1 ? '' : 's'})` : 'Filtros'}
        aria-haspopup="dialog"
        className={`relative w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-[14px] border transition-colors duration-200 ${
          filtrosAtivos > 0 ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink)]'
        }`}
      >
        <SlidersHorizontal className="w-5 h-5" strokeWidth={2} />
        {filtrosAtivos > 0 && (
          <span key={filtrosAtivos} className="badge-pop absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[var(--accent)] text-white text-[11px] font-bold leading-[19px] text-center ring-2 ring-[var(--bg)] tabular-nums">
            {filtrosAtivos}
          </span>
        )}
      </button>
    </div>
  );
}

export function RotuloListaCelular({ texto, ordem, aoMudarOrdem }: {
  texto: string;
  ordem: OrdemCelular;
  aoMudarOrdem: (o: OrdemCelular) => void;
}) {
  const [aberta, setAberta] = useState(false);
  const atual = ordemPorValor(ordem);
  return (
    <div className="md:hidden mt-3.5 mb-2 flex items-center justify-between gap-3 px-1">
      <p className="text-[13px] text-[var(--ink-muted)] tabular-nums truncate" aria-live="polite">{texto}</p>
      <button
        type="button"
        onClick={() => setAberta(true)}
        aria-haspopup="dialog"
        aria-label={`Ordem: ${atual.rotulo}. Mudar`}
        className="alvo-toque-v relative shrink-0 h-8 -my-2 -mr-1 px-1 inline-flex items-center gap-0.5 rounded-lg text-[13px] font-medium text-[var(--accent)] active:opacity-60"
      >
        {atual.rotulo}
        <ChevronDown className="w-3.5 h-3.5" strokeWidth={2.5} />
      </button>
      <FolhaCelular aberta={aberta} aoFechar={() => setAberta(false)} titulo="Ordenar">
        <div role="radiogroup" aria-label="Ordem da lista" className="pt-1">
          {ORDENS_CELULAR.map(o => {
            const escolhida = o.valor === ordem;
            return (
              <button
                key={o.valor}
                type="button"
                role="radio"
                aria-checked={escolhida}
                onClick={() => { setAberta(false); if (!escolhida) { vibrar('toque'); aoMudarOrdem(o.valor); } }}
                className="w-full h-[52px] px-5 flex items-center justify-between gap-3 text-left text-[16px] active:bg-[var(--bg)] transition-colors"
              >
                <span className={escolhida ? 'font-semibold text-[var(--accent)]' : 'text-[var(--ink)]'}>{o.rotulo}</span>
                {escolhida && <Check className="w-5 h-5 text-[var(--accent)]" strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      </FolhaCelular>
    </div>
  );
}
