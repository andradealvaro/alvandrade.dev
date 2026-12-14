import type { FiltrosNF, NotaFiscal } from '@/vitrine/nf/types';
import type { OrdenacaoNF } from '@/vitrine/nf/lib/notasQuery';
import { diasAteVencimento, hojeVencimento } from '@/vitrine/nf/lib/utils/vencimento';

// Tela da obra no celular (redesenho "Obra no celular v3", aprovado no Figma em 2026-11-05). Regras puras, sem tela e sem banco,
// para ter teste: as visões (A processar, Alertas, Todas, Aprovadas), o trilho de etapas do cartão, a pílula de vencimento, as
// ordens da lista e a preferência guardada no aparelho. O computador continua com a tabela e o marcador "Ocultar processadas".

export type VisaoObra = 'processar' | 'alertas' | 'todas' | 'aprovadas';

export const VISOES_OBRA: { valor: VisaoObra; rotulo: string }[] = [
  { valor: 'processar', rotulo: 'A processar' },
  { valor: 'alertas', rotulo: 'Alertas' },
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'aprovadas', rotulo: 'Aprovadas' },
];

/**
 * A lista "A processar" filtra pela coluna calculada `nf_a_processar` do banco (mesma regra do número do card da obra e da
 * Central, ver aplicarFiltrosNotas). Esta é a mesma regra para uma nota já carregada, usada só para decidir na hora se a nota
 * aprovada pelo gesto sai da lista (a resposta do servidor, logo em seguida, é quem manda). obraCelular.test.ts lê a função
 * do banco e falha se as duas divergirem.
 */
export function notaAProcessar(
  nf: Pick<NotaFiscal, 'status_proc_obra' | 'status_proc_escritorio' | 'responsavel_escritorio' | 'status_proc_engenharia' | 'status_medicao' | 'cancelada' | 'dispensada'>,
  regras: { engenhariaAtiva: boolean; medicaoConta: boolean },
): boolean {
  if (nf.cancelada || nf.dispensada) return false;
  if (nf.status_proc_obra === 'pendente') return true;
  if (nf.status_proc_escritorio === 'pendente' && nf.responsavel_escritorio !== 'dispensado') return true;
  if (regras.medicaoConta && nf.status_medicao === 'pendente') return true;
  return regras.engenhariaAtiva && nf.status_proc_engenharia === 'pendente';
}

const plural = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;

/** Texto acima da lista: "18 notas para processar", "1 nota com alerta", "127 notas", "109 notas aprovadas". */
export function textoContagemLista(visao: VisaoObra, total: number): string {
  if (visao === 'processar') return `${plural(total, 'nota', 'notas')} para processar`;
  if (visao === 'alertas') return `${plural(total, 'nota', 'notas')} com alerta`;
  if (visao === 'aprovadas') return plural(total, 'nota aprovada', 'notas aprovadas');
  return plural(total, 'nota', 'notas');
}

// ---------------------------------------------------------------------------------------------------------------------------
// Trilho de etapas do cartão: Adm. → (Eng.) → Escrit. A etapa "atual" é a primeira que ainda falta (é onde a nota está parada);
// as que vêm depois ficam apagadas. Cancelada/dispensada não passam pelo fluxo: todas as etapas ficam "fora".

export type CampoEtapa = 'status_proc_obra' | 'status_proc_engenharia' | 'status_proc_escritorio' | 'status_medicao';
export type EstadoEtapa = 'feita' | 'atual' | 'pendente' | 'fora';
export interface EtapaTrilho { campo: CampoEtapa; rotulo: string; nome: string; estado: EstadoEtapa }

export function etapasDoTrilho(
  nf: Pick<NotaFiscal, 'status_proc_obra' | 'status_proc_engenharia' | 'status_proc_escritorio' | 'responsavel_escritorio' | 'status_medicao' | 'cancelada' | 'dispensada'>,
  opcoes: { engenhariaAtiva: boolean; mostrarMedicao: boolean },
): EtapaTrilho[] {
  const base: { campo: CampoEtapa; rotulo: string; nome: string; feita: boolean; fora: boolean }[] = [
    { campo: 'status_proc_obra', rotulo: 'Adm.', nome: 'Adm. de Obras', feita: nf.status_proc_obra === 'realizado', fora: nf.status_proc_obra === 'dispensado' },
  ];
  if (opcoes.engenhariaAtiva || nf.status_proc_engenharia === 'realizado') {
    base.push({ campo: 'status_proc_engenharia', rotulo: 'Eng.', nome: 'Engenharia', feita: nf.status_proc_engenharia === 'realizado', fora: false });
  }
  base.push({
    campo: 'status_proc_escritorio', rotulo: 'Escrit.', nome: 'Escritório',
    feita: nf.status_proc_escritorio === 'realizado',
    fora: nf.responsavel_escritorio === 'dispensado' && nf.status_proc_escritorio !== 'realizado',
  });
  if (opcoes.mostrarMedicao) {
    base.push({ campo: 'status_medicao', rotulo: 'Medição', nome: 'Medição', feita: nf.status_medicao === 'realizado', fora: false });
  }
  const semFluxo = !!(nf.cancelada || nf.dispensada);
  let achouAtual = false;
  return base.map(e => {
    let estado: EstadoEtapa;
    if (semFluxo || e.fora) estado = 'fora';
    else if (e.feita) estado = 'feita';
    else if (!achouAtual) { estado = 'atual'; achouAtual = true; }
    else estado = 'pendente';
    return { campo: e.campo, rotulo: e.rotulo, nome: e.nome, estado };
  });
}

/**
 * Etapas que a pessoa pode aprovar nesta nota (a que ainda falta e para a qual tem permissão). É o que o gesto de deslizar oferece:
 * o deslize NUNCA aprova direto, sempre pergunta qual etapa (quando há mais de uma) e, para a Adm. de Obras, o que está presente na nota.
 */
export function etapasAprovaveis(etapas: EtapaTrilho[], pode: Record<CampoEtapa, boolean>): CampoEtapa[] {
  return etapas.filter(e => (e.estado === 'atual' || e.estado === 'pendente') && pode[e.campo]).map(e => e.campo);
}

// ---------------------------------------------------------------------------------------------------------------------------
// Pílula de vencimento ("vence em 3 d", "venceu há 2 d", "em 12 d"). Só para nota que ainda está no fluxo: a já processada,
// cancelada ou dispensada não mostra (ninguém precisa correr com ela). O "hoje" e a conta de dias são os mesmos da tabela do
// computador, do resumo da obra e do e-mail de vencimentos (vencimento.ts), para os números nunca discordarem.

export type TomVencimento = 'vencida' | 'perto' | 'longe';

export const hojeDoSistema = hojeVencimento;

export function pilulaVencimento(dataVencimento: string | null | undefined, hoje: string): { texto: string; tom: TomVencimento } | null {
  if (!dataVencimento || !/^\d{4}-\d{2}-\d{2}/.test(dataVencimento)) return null;
  const dias = diasAteVencimento(dataVencimento.slice(0, 10), hoje);
  if (Number.isNaN(dias)) return null;
  if (dias < 0) return { texto: `venceu há ${-dias} d`, tom: 'vencida' };
  if (dias === 0) return { texto: 'vence hoje', tom: 'perto' };
  if (dias <= 7) return { texto: `vence em ${dias} d`, tom: 'perto' };
  return { texto: `em ${dias} d`, tom: 'longe' };
}

/** "03/11" (mesmo ano) ou "03/11/25" (outro ano), para a linha "NF 60449 · 03/11". */
export function dataCurta(data: string | null | undefined, hoje: string): string {
  if (!data || !/^\d{4}-\d{2}-\d{2}/.test(data)) return '';
  const [a, m, d] = [data.slice(0, 4), data.slice(5, 7), data.slice(8, 10)];
  return a === hoje.slice(0, 4) ? `${d}/${m}` : `${d}/${m}/${a.slice(2)}`;
}

// ---------------------------------------------------------------------------------------------------------------------------
// Filtro de vencimento (folha de filtros do celular). As datas são strings YYYY-MM-DD, comparadas com o mesmo "hoje" acima.

export type FiltroVencimento = NonNullable<FiltrosNF['vencimento']>;

export function limitesVencimento(filtro: FiltroVencimento, hoje: string): { antesDe?: string; de?: string; ate?: string; semData?: true } | null {
  if (filtro === 'vencidas') return { antesDe: hoje };
  if (filtro === 'proximos_7') {
    const [a, m, d] = hoje.split('-').map(Number);
    const em7 = new Date(Date.UTC(a, m - 1, d + 7)).toISOString().slice(0, 10);
    return { de: hoje, ate: em7 };
  }
  if (filtro === 'sem_data') return { semData: true };
  return null;
}

/** Quantos filtros da folha estão ligados (a busca fica de fora: tem o próprio campo). Vai no selo do botão de filtros. */
export function contarFiltrosCelular(f: FiltrosNF): number {
  let n = 0;
  if (f.status_proc_obra) n++;
  if (f.status_proc_engenharia) n++;
  if (f.status_proc_escritorio) n++;
  if (f.responsavel_escritorio) n++;
  if (f.recebimento) n++;
  if (f.vencimento) n++;
  if (f.data_emissao_ini || f.data_emissao_fim) n++;
  if (f.data_upload_ini || f.data_upload_fim) n++;
  if (f.uploaded_by) n++;
  return n;
}

// ---------------------------------------------------------------------------------------------------------------------------
// Ordem da lista. "Mais antigas primeiro" é o padrão no celular: quem processa trabalha da fila mais velha para a mais nova.

export type OrdemCelular = 'antigas' | 'recentes' | 'vencimento' | 'valor' | 'fornecedor';

export const ORDENS_CELULAR: { valor: OrdemCelular; rotulo: string; ordenacao: OrdenacaoNF | null }[] = [
  { valor: 'antigas', rotulo: 'Mais antigas primeiro', ordenacao: { campo: 'created_at', asc: true } },
  { valor: 'recentes', rotulo: 'Mais recentes primeiro', ordenacao: null },
  { valor: 'vencimento', rotulo: 'Vencimento mais próximo', ordenacao: { campo: 'data_vencimento', asc: true } },
  { valor: 'valor', rotulo: 'Maior valor primeiro', ordenacao: { campo: 'valor_bruto', asc: false } },
  { valor: 'fornecedor', rotulo: 'Fornecedor de A a Z', ordenacao: { campo: 'razao_social', asc: true } },
];

export function ordemPorValor(valor: OrdemCelular) {
  return ORDENS_CELULAR.find(o => o.valor === valor) ?? ORDENS_CELULAR[0];
}

// ---------------------------------------------------------------------------------------------------------------------------
// Preferência do aparelho: a última visão e a ordem escolhidas valem para todas as obras (quem processa costuma trabalhar
// sempre do mesmo jeito). Leitura/gravação nunca quebram a tela: armazenamento bloqueado volta ao padrão.

export const CHAVE_PREFERENCIA_OBRA_CELULAR = 'nfp-obra-celular';
export interface PreferenciaObraCelular { visao: VisaoObra; ordem: OrdemCelular }
export const PREFERENCIA_PADRAO: PreferenciaObraCelular = { visao: 'processar', ordem: 'antigas' };

export function lerPreferenciaObraCelular(texto: string | null): PreferenciaObraCelular {
  if (!texto) return PREFERENCIA_PADRAO;
  try {
    const p = JSON.parse(texto) as Partial<PreferenciaObraCelular>;
    const visao = VISOES_OBRA.some(v => v.valor === p.visao) ? p.visao as VisaoObra : PREFERENCIA_PADRAO.visao;
    const ordem = ORDENS_CELULAR.some(o => o.valor === p.ordem) ? p.ordem as OrdemCelular : PREFERENCIA_PADRAO.ordem;
    return { visao, ordem };
  } catch (e) {
    console.error('[obraCelular] lerPreferencia:', e, { texto });
    return PREFERENCIA_PADRAO;
  }
}
