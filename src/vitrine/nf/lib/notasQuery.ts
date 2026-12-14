import { MEDICAO_VISIVEL } from '@/vitrine/nf/lib/utils/medicaoVisivel';
import type { FiltrosNF, NotaFiscal } from '@/vitrine/nf/types';
import { valorFiltroSeguro } from '@/vitrine/nf/lib/utils/postgrestFilter';
import { limitesVencimento } from '@/vitrine/nf/lib/utils/obraCelular';
import { hojeVencimento } from '@/vitrine/nf/lib/utils/vencimento';
import { filtroOrDosGrupos, gruposDaBusca } from '@/vitrine/nf/lib/utils/termosBusca';

// O arquivo original de uma NF vinda da Qive (ou enviada como .xml manualmente) é o próprio XML —
// sem anexo complementar mesclado (arquivo_final_path), o "arquivo" da nota é aquele XML cru.
// Nesse caso, visualizar/baixar deve passar pelo DANFE (nf/[id]/danfe) em vez de abrir/baixar o
// XML direto, que não é legível pra ninguém conferir manualmente. Compartilhado entre NFTable.tsx
// e central/page.tsx (Central de Notas) — os dois têm os mesmos botões Ver/Baixar.
export function ehXmlSemMerge(nf: NotaFiscal): boolean {
  return !nf.arquivo_final_path && (nf.nome_arquivo_original ?? '').toLowerCase().endsWith('.xml');
}

// Uma nota cujo arquivo original é XML mas já tem `arquivo_final_path` preenchido é um DANFE
// gerado automaticamente (scripts/gerar-danfe-pdf.mjs) — o PDF é só a representação VISUAL; o XML
// (documento fiscal válido de verdade no Brasil) continua intacto em `storage_path`, só deixa de
// aparecer em qualquer botão desde que arquivo_final_path exista. Usado pra manter um "Baixar XML
// original" visível nesses casos, em vez do XML ficar inacessível pela interface.
export function ehPdfGeradoDeXml(nf: NotaFiscal): boolean {
  return !!nf.arquivo_final_path && (nf.nome_arquivo_original ?? '').toLowerCase().endsWith('.xml');
}

// Monta a URL do DANFE já carregando via querystring o que a tela que abriu o link tem em mãos
// (path do XML, número, valor, aviso de revisão) — a página /nf/[id]/danfe usa isso pra começar o
// download do XML na hora, sem esperar um SELECT em notas_fiscais antes (a nota já foi carregada
// aqui, buscar de novo é um round-trip inteiro desperdiçado). Sem esses params, a página cai no
// fallback antigo (SELECT + download em sequência) — continua funcionando pra link direto/favorito.
export function danfeUrl(nf: NotaFiscal, opts: { baixar?: boolean } = {}): string {
  const path = nf.arquivo_final_path ?? nf.storage_path;
  const params = new URLSearchParams();
  if (path) params.set('path', path);
  if (nf.numero_nf) params.set('numero', nf.numero_nf);
  if (nf.valor_bruto != null) params.set('valor', String(nf.valor_bruto));
  if (nf.status_extracao === 'revisao_necessaria') {
    params.set('rev', '1');
    if (nf.motivo_revisao) params.set('motivo', nf.motivo_revisao);
  }
  if (opts.baixar) params.set('baixar', '1');
  const qs = params.toString();
  return `/nf/${nf.id}/danfe${qs ? `?${qs}` : ''}`;
}

// Select padrão das NFs com os joins de perfis (uploader e responsáveis).
// observacoes(count) traz a quantidade de observações por NF (para o badge de notificação na tabela)
// sem carregar o texto — o PostgREST resolve via a FK observacoes.nf_id -> notas_fiscais.
export const NOTAS_SELECT = `*,
  uploader:profiles!notas_fiscais_uploaded_by_fkey(nome),
  resp_obra_profile:profiles!notas_fiscais_resp_proc_obra_fkey(nome),
  resp_escritorio_profile:profiles!notas_fiscais_resp_proc_escritorio_fkey(nome),
  resp_medicao_profile:profiles!notas_fiscais_resp_medicao_fkey(nome),
  resp_engenharia_profile:profiles!notas_fiscais_resp_proc_engenharia_fkey(nome),
  cancelada_por_profile:profiles!notas_fiscais_cancelada_por_fkey(nome),
  dispensada_por_profile:profiles!notas_fiscais_dispensada_por_fkey(nome),
  observacoes(count)`;

export type CampoOrdenavel = 'numero_nf' | 'razao_social' | 'valor_bruto' | 'valor_liquido' | 'data_emissao'
  | 'status_proc_obra' | 'status_proc_escritorio' | 'status_medicao' | 'status_proc_engenharia'
  // Só as ordens do celular ("Mais antigas primeiro", "Vencimento mais próximo"); a tabela não tem coluna clicável para eles.
  | 'created_at' | 'data_vencimento';
export interface OrdenacaoNF { campo: CampoOrdenavel; asc: boolean }

// Ordenação: alerta ativo sempre no topo (não muda com a ordenação escolhida pelo usuário — é
// prioridade de atenção, não critério de coluna). Sem `ordenacao`, cai no padrão: erro/revisão
// primeiro (status_extracao asc), depois mais recentes primeiro. Com `ordenacao` (clique num
// cabeçalho de coluna em NFTable), ordena por ela em vez do padrão created_at.
// Genérico (mesmo padrão de aplicarFiltrosNotas abaixo) — evita acoplamento com os tipos internos
// do PostgREST; a assinatura pública fica tipada (Q -> Q), o `any` fica só na implementação.
export function ordenarNotas<Q>(query: Q, ordenacao?: OrdenacaoNF): Q {
  const q = query as any;
  const base = q.order('alerta_ativo', { ascending: false });
  if (ordenacao) {
    const q2 = base.order(ordenacao.campo, { ascending: ordenacao.asc, nullsFirst: false });
    // Desempate pela entrada mais recente; quando a própria ordem já é a data de entrada, o desempate é o id (ordem estável).
    return ordenacao.campo === 'created_at' ? q2.order('id', { ascending: true }) : q2.order('created_at', { ascending: false });
  }
  return base
    .order('status_extracao', { ascending: true })
    .order('created_at', { ascending: false });
}

// Paginação server-side (0-indexed) — mesma fórmula repetida em central/page.tsx (resultados e
// fila da Qive), obras/[slug]/page.tsx e settings/logs/page.tsx antes desta extração (achado da
// revisão técnica 2026-07-27). Genérico, mesmo padrão de aplicarFiltrosNotas/ordenarNotas acima.
export function paginar<Q>(query: Q, pagina: number, tamanho: number): Q {
  const q = query as any;
  return q.range(pagina * tamanho, pagina * tamanho + tamanho - 1);
}

// Aplica os filtros da tela a uma query do Supabase (server-side).
// Genérico simples para evitar acoplamento com os tipos internos do PostgREST.
// "Processada" = passou pela Adm. de Obras E pelo Escritório (aprovada, ou etapa dispensada — o
// mesmo critério que tira a nota da conta de pendências). A condição abaixo é o COMPLEMENTO (o que
// continua visível quando o usuário marca "Ocultar processadas"): obra pendente OU escritório ainda
// em aberto. Medição e Engenharia não entram (Medição está escondida; Engenharia é opcional por obra).
export const CONDICAO_NAO_PROCESSADA =
  'status_proc_obra.eq.pendente,and(status_proc_escritorio.neq.realizado,responsavel_escritorio.neq.dispensado)';

// Mesma regra da condição abaixo, para uma nota já carregada em memória (usada para animar a saída
// das linhas que o marcador vai esconder).
export function notaProcessada(nf: { status_proc_obra?: string | null; status_proc_escritorio?: string | null; responsavel_escritorio?: string | null }): boolean {
  return (nf.status_proc_obra === 'realizado' || nf.status_proc_obra === 'dispensado')
    && (nf.status_proc_escritorio === 'realizado' || nf.responsavel_escritorio === 'dispensado');
}

/** Vencimento só chama atenção (cor e "há N d") enquanto a nota ainda pede ação: mesma regra dos cartões do celular. */
export function vencimentoPedeAtencao(nf: Parameters<typeof notaProcessada>[0] & { cancelada?: boolean | null; dispensada?: boolean | null }): boolean {
  return !nf.cancelada && !nf.dispensada && !notaProcessada(nf);
}

// A própria condição de "processada" — usada para contar quantas notas o marcador está escondendo.
export const CONDICAO_PROCESSADA =
  'and(status_proc_obra.neq.pendente,or(status_proc_escritorio.eq.realizado,responsavel_escritorio.eq.dispensado))';

export interface OpcoesFiltroNotas {
  /** Marcador "Ocultar processadas" (tabela do computador). */
  ocultarProcessadas?: boolean;
  /** Só as processadas (selo "N ocultas" do computador e a visão "Aprovadas" do celular). */
  apenasProcessadas?: boolean;
  /** Visão "A processar" do celular: a coluna calculada nf_a_processar do banco, a mesma regra do card da obra e da Central. */
  aProcessar?: boolean;
  /** Visão "Alertas" do celular: só notas com alerta aberto. */
  apenasAlertas?: boolean;
  /** Dia de referência do filtro de vencimento (YYYY-MM-DD, o mesmo "hoje" de vencimento.ts). Parâmetro só para teste. */
  hoje?: string;
}

export function aplicarFiltrosNotas<Q>(query: Q, f: FiltrosNF, opcoes: OpcoesFiltroNotas = {}): Q {
  let q = query as any;
  // Coluna calculada do banco (nunca reimplementar o OR de status aqui, ver CLAUDE.md, Pending counts).
  if (opcoes.aProcessar) q = q.eq('nf_a_processar', true);
  if (opcoes.apenasAlertas) q = q.eq('alerta_ativo', true);
  // Condição de "visão" que precisa conviver com a busca num .or() só (dois .or() viram parâmetros `or` repetidos):
  // `lista` vai sozinha no .or() quando não há busca; `grupo` é a mesma condição já pronta para ser aninhada.
  const visao = opcoes.ocultarProcessadas ? { lista: CONDICAO_NAO_PROCESSADA, grupo: `or(${CONDICAO_NAO_PROCESSADA})` }
    : opcoes.apenasProcessadas ? { lista: CONDICAO_PROCESSADA, grupo: CONDICAO_PROCESSADA }
      : null;
  // Busca única da barra sempre visível (NF OU razão social OU CNPJ) — OR entre as 3 colunas,
  // diferente de numero_nf/razao_social/cnpj abaixo, que são ANDados entre si quando setados
  // independentemente (uso da IA em /api/perguntar-nf). valorFiltroSeguro evita que vírgula/
  // parênteses digitados pelo usuário mudem o agrupamento do .or() do PostgREST.
  // Com termos em etiqueta (lib/utils/termosBusca.ts): um "ou" por grupo e "e" entre os grupos, tudo num .or() só.
  const grupos = gruposDaBusca(f.termos, f.busca);
  if (grupos) {
    q = q.or(filtroOrDosGrupos(grupos, 'cnpj', visao?.grupo));
  } else if (f.busca) {
    const digits = f.busca.replace(/\D/g, '');
    const clauses = [
      `numero_nf.ilike.${valorFiltroSeguro(`%${f.busca}%`)}`,
      `razao_social.ilike.${valorFiltroSeguro(`%${f.busca}%`)}`,
    ];
    if (digits.length >= 2) clauses.push(`cnpj.ilike.%${digits}%`);
    // Com "ocultar processadas" ligado, as duas condições precisam valer juntas. Dois .or() na mesma
    // consulta viram dois parâmetros `or` repetidos, então aninha num só: or=(and(or(busca),or(proc))).
    const busca = clauses.join(',');
    q = q.or(visao ? `and(or(${busca}),${visao.grupo})` : busca);
  } else if (visao) {
    q = q.or(visao.lista);
  }
  if (f.numero_nf) q = q.ilike('numero_nf', `%${f.numero_nf}%`);
  if (f.razao_social) q = q.ilike('razao_social', `%${f.razao_social}%`);
  if (f.cnpj) {
    // CNPJ completo: os 14 dígitos em ordem com qualquer coisa entre eles, para casar também as notas antigas guardadas com ponto e barra.
    const d = f.cnpj.replace(/\D/g, '');
    q = q.ilike('cnpj', d.length === 14 ? `%${d.split('').join('%')}%` : `%${d}%`);
  }
  if (f.status_proc_obra) q = q.eq('status_proc_obra', f.status_proc_obra);
  if (f.status_proc_escritorio) q = q.eq('status_proc_escritorio', f.status_proc_escritorio);
  if (f.responsavel_escritorio) q = q.eq('responsavel_escritorio', f.responsavel_escritorio);
  if (MEDICAO_VISIVEL && f.status_medicao) q = q.eq('status_medicao', f.status_medicao); // escondido na interface: ignora filtro salvo
  if (f.status_proc_engenharia) q = q.eq('status_proc_engenharia', f.status_proc_engenharia);
  // "Pendente" só traz o que ainda pede ação naquela etapa (achado do usuário 2026-12-04: aparecia "dispensado" com o filtro de
  // pendentes). Nota cancelada ou dispensada mantém as etapas em 'pendente' na coluna, e o escritório dispensado (responsavel_escritorio)
  // também deixa status_proc_escritorio em 'pendente'. Mesma regra de nf_a_processar; a Central faz igual (runSearch e central_resumo_consulta).
  const filtraPendente = [f.status_proc_obra, f.status_proc_escritorio, f.status_proc_engenharia, MEDICAO_VISIVEL ? f.status_medicao : '']
    .includes('pendente');
  if (filtraPendente) q = q.not('cancelada', 'is', true).not('dispensada', 'is', true);
  if (f.status_proc_escritorio === 'pendente') q = q.neq('responsavel_escritorio', 'dispensado');
  if (f.uploaded_by) q = q.eq('uploaded_by', f.uploaded_by);
  if (f.recebimento === 'recebido') q = q.not('recebimento_em', 'is', null);
  if (f.recebimento === 'nao_recebido') q = q.is('recebimento_em', null);
  const venc = f.vencimento ? limitesVencimento(f.vencimento, opcoes.hoje ?? hojeVencimento()) : null;
  if (venc?.antesDe) q = q.lt('data_vencimento', venc.antesDe);
  if (venc?.de) q = q.gte('data_vencimento', venc.de);
  if (venc?.ate) q = q.lte('data_vencimento', venc.ate);
  if (venc?.semData) q = q.is('data_vencimento', null);
  // Nota processada, cancelada ou dispensada nunca é "vencida" nem "vence em 7 dias": só entra quem ainda espera ação (mesma coluna
  // calculada da fila "A processar"; o resumo da Central faz o mesmo em central_resumo_consulta, migration 20261202120000).
  if (venc?.antesDe || (venc?.de && venc?.ate)) q = q.eq('nf_a_processar', true);
  // created_at é TIMESTAMPTZ; sem timezone explícito nessas strings, o Postgres interpretava o
  // limite em UTC — um upload feito à noite (horário de Brasília, UTC-3) podia cair "no dia
  // seguinte" em UTC e ficar fora do filtro "até hoje" que o usuário monta pensando no fuso dele
  // (achado da auditoria QA 2026-07-28). Operação é 100% Brasil, então o offset fixo -03:00
  // resolve sem precisar de biblioteca de timezone.
  if (f.data_upload_ini) q = q.gte('created_at', `${f.data_upload_ini}T00:00:00.000-03:00`);
  if (f.data_upload_fim) q = q.lte('created_at', `${f.data_upload_fim}T23:59:59.999-03:00`);
  if (f.data_emissao_ini) q = q.gte('data_emissao', f.data_emissao_ini);
  if (f.data_emissao_fim) q = q.lte('data_emissao', f.data_emissao_fim);
  // Valor bruto (busca que entende frase). Só número: texto qualquer aqui não chega ao banco.
  const valorMin = f.valor_min ? Number(f.valor_min) : NaN;
  const valorMax = f.valor_max ? Number(f.valor_max) : NaN;
  if (Number.isFinite(valorMin)) q = q.gte('valor_bruto', valorMin);
  if (Number.isFinite(valorMax)) q = q.lte('valor_bruto', valorMax);
  return q as Q;
}
