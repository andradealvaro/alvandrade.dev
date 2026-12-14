// Termos de busca que se acumulam (2026-11-27, pedido do usuário, como na busca da Qive): cada Enter vira uma etiqueta e o campo
// fica livre para o próximo. Regra de combinação: termos do mesmo tipo SOMAM ("185" ou "190"; "gilberto" ou "rotema") e tipos
// diferentes AFUNILAM ("gilberto" e "185"). Dois tipos: fornecedor (texto ou CNPJ) e número da nota. Regras puras, usadas pela
// lista da obra, pela Central (que repete as mesmas regras na função central_resumo_consulta) e pela fila da Qive.
//
// Guardados numa string com um termo por linha (e não numa lista) para continuar valendo o "filtro vazio é string vazia" que as
// telas já usam.
import { formatCNPJ } from '@/vitrine/nf/lib/utils/formatacao';
import { valorFiltroSeguro } from '@/vitrine/nf/lib/utils/postgrestFilter';

export const MAX_TERMOS = 50;
const MAX_LETRAS_DO_TERMO = 80;
/** A partir deste tamanho, um número também é procurado no CNPJ (raiz de CNPJ tem 8 dígitos). */
const DIGITOS_DE_RAIZ_CNPJ = 8;

export type TipoTermo = 'texto' | 'numero' | 'cnpj';

export interface Termo {
  tipo: TipoTermo;
  /** Como a pessoa escreveu (sem espaços sobrando): é o que fica guardado e identifica a etiqueta. */
  texto: string;
  /** O que é procurado: número sem zeros à esquerda, CNPJ só com dígitos, ou o próprio texto. */
  valor: string;
}

/** Termo pronto para procurar. `exato` = já virou etiqueta; falso = ainda está sendo digitado (procura por pedaço). */
export interface Criterio extends Termo { exato: boolean }
export interface GruposBusca { fornecedor: Criterio[]; numero: Criterio[] }

const semZeros = (d: string) => d.replace(/^0+(?=\d)/, '');

export function lerTermo(entrada: string): Termo | null {
  const texto = entrada.replace(/\s+/g, ' ').trim().slice(0, MAX_LETRAS_DO_TERMO);
  if (!texto) return null;
  const digitos = texto.replace(/\D/g, '');
  const numero = (d: string): Termo => ({ tipo: 'numero', texto, valor: semZeros(d) });
  const cnpj: Termo = { tipo: 'cnpj', texto, valor: digitos };
  if (/^\d+$/.test(texto)) return digitos.length === 14 ? cnpj : numero(digitos);
  if (/^\d{1,3}(\.\d{3})+$/.test(texto)) return numero(digitos);
  if (/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/.test(texto)) return cnpj;
  if (/^[\d./-]+$/.test(texto) && texto.includes('/') && digitos.length >= DIGITOS_DE_RAIZ_CNPJ) return cnpj;
  const comPrefixo = texto.match(/^(?:nfs?-?e|nf|nota)\s*(?:n[º°o]?\.?)?\s*(\d+)$/i);
  if (comPrefixo) return numero(comPrefixo[1]);
  return { tipo: 'texto', texto, valor: texto };
}

const NUMERO_DE_LISTA = /^(?:\d{1,3}(?:\.\d{3})+|\d{1,15})$/;

/** "185, 190, 192" ou "185 190": vários números de uma vez. "1500,00" e "185,19" são valor, não lista. */
export function ehListaDeNumeros(entrada: string): boolean {
  const t = entrada.trim();
  if (/^\d+,\d{1,2}$/.test(t)) return false;
  const itens = t.split(/[,;\s]+/).filter(Boolean);
  return itens.length >= 2 && itens.every(i => NUMERO_DE_LISTA.test(i));
}

/** Separa o que foi digitado ou colado: uma linha (ou ponto e vírgula) por termo; lista de números vira um termo por número. */
export function itensDaEntrada(entrada: string): string[] {
  return entrada.split(/[\n\r\t;]+/)
    .flatMap(parte => (ehListaDeNumeros(parte) ? parte.split(/[,\s]+/) : [parte]))
    .map(p => p.trim())
    .filter(Boolean);
}

export function lerTermos(guardados: string | null | undefined): Termo[] {
  if (!guardados) return [];
  return guardados.split('\n').map(lerTermo).filter((t): t is Termo => t !== null).slice(0, MAX_TERMOS);
}

const chave = (t: Termo) => `${t.tipo}:${t.valor.toLocaleLowerCase('pt-BR')}`;

export function adicionarTermos(guardados: string | null | undefined, entrada: string): { termos: string; cortados: number } {
  const lista = lerTermos(guardados);
  const vistos = new Set(lista.map(chave));
  let cortados = 0;
  for (const item of itensDaEntrada(entrada)) {
    const t = lerTermo(item);
    if (!t || vistos.has(chave(t))) continue;
    if (lista.length >= MAX_TERMOS) { cortados++; continue; }
    vistos.add(chave(t));
    lista.push(t);
  }
  return { termos: lista.map(t => t.texto).join('\n'), cortados };
}

export function removerTermo(guardados: string | null | undefined, texto: string): string {
  return lerTermos(guardados).filter(t => t.texto !== texto).map(t => t.texto).join('\n');
}

export function removerUltimoTermo(guardados: string | null | undefined): string {
  return lerTermos(guardados).slice(0, -1).map(t => t.texto).join('\n');
}

/** Rótulo da etiqueta. */
export function rotuloDoTermo(t: Termo): { rotulo: string; valor: string } {
  if (t.tipo === 'numero') return { rotulo: 'NF', valor: t.texto.replace(/^\D+/, '') || t.valor };
  if (t.tipo === 'cnpj') return { rotulo: 'CNPJ', valor: t.valor.length === 14 ? formatCNPJ(t.valor) : t.texto };
  return { rotulo: 'Texto', valor: t.texto };
}

/** "gilberto ou rotema e 185": a busca inteira em uma frase (tela vazia). */
export function descreverTermos(guardados: string | null | undefined, digitando = ''): string {
  const g = gruposDaBusca(guardados, digitando);
  if (!g) return digitando.trim();
  return [g.fornecedor, g.numero].filter(l => l.length > 0).map(l => l.map(c => c.texto).join(' ou ')).join(' e ');
}

/**
 * Os grupos que a busca procura. Null quando não há etiqueta nenhuma: aí a tela faz a busca de sempre com o texto digitado.
 * O texto ainda não confirmado (2 letras ou mais) entra no grupo dele, para a lista já mostrar como vai ficar depois do Enter.
 */
export function gruposDaBusca(guardados: string | null | undefined, digitando = ''): GruposBusca | null {
  const termos = lerTermos(guardados);
  if (termos.length === 0) return null;
  const criterios: Criterio[] = termos.map(t => ({ ...t, exato: true }));
  const vivo = digitando.trim().length >= 2 ? lerTermo(digitando) : null;
  if (vivo && !termos.some(t => chave(t) === chave(vivo))) criterios.push({ ...vivo, exato: false });
  return {
    fornecedor: criterios.filter(c => c.tipo !== 'numero'),
    numero: criterios.filter(c => c.tipo === 'numero'),
  };
}

/** CNPJ completo casa com ou sem pontuação (14 dígitos em ordem); parcial, "contém". */
export function padraoDoCnpj(digitos: string): string {
  return digitos.length === 14 ? `%${digitos.split('').join('%')}%` : `%${digitos}%`;
}

function clausulasDoCriterio(c: Criterio, colunaCnpj: string): string[] {
  const contem = (coluna: string, v: string) => `${coluna}.ilike.${valorFiltroSeguro(`%${v}%`)}`;
  if (c.tipo === 'cnpj') return [`${colunaCnpj}.ilike.${padraoDoCnpj(c.valor)}`];
  if (c.tipo === 'texto') return [contem('numero_nf', c.valor), contem('razao_social', c.valor)];
  if (!c.exato) return [contem('numero_nf', c.valor), contem('razao_social', c.valor), `${colunaCnpj}.ilike.%${c.valor}%`];
  // Número confirmado: a nota exata, com ou sem zeros à esquerda ("58" não traz a 6258).
  const exatas = [`numero_nf.match.${valorFiltroSeguro(`^0*${c.valor}$`)}`];
  if (c.valor.length >= DIGITOS_DE_RAIZ_CNPJ) exatas.push(`${colunaCnpj}.ilike.%${c.valor}%`);
  return exatas;
}

/** Uma lista de condições "ou" por grupo; entre as listas vale "e". Formato do .or() do PostgREST. */
export function condicoesDosGrupos(g: GruposBusca, colunaCnpj = 'cnpj'): string[] {
  return [g.fornecedor, g.numero]
    .filter(lista => lista.length > 0)
    .map(lista => lista.flatMap(c => clausulasDoCriterio(c, colunaCnpj)).join(','));
}

/**
 * O argumento de UM .or() com tudo: um "ou" por grupo e "e" entre eles. `extra` é outra condição que precisa valer junto (a visão
 * "ocultar processadas"), já no formato aninhável.
 */
export function filtroOrDosGrupos(g: GruposBusca, colunaCnpj = 'cnpj', extra?: string | null): string {
  const condicoes = condicoesDosGrupos(g, colunaCnpj);
  if (condicoes.length === 1 && !extra) return condicoes[0];
  return `and(${[...condicoes.map(c => `or(${c})`), ...(extra ? [extra] : [])].join(',')})`;
}

/** A mesma regra para uma lista já carregada no navegador (fila da Qive). */
export function casaTermos(nota: { numero_nf?: string | null; razao_social?: string | null; cnpj?: string | null }, g: GruposBusca): boolean {
  const numero = (nota.numero_nf ?? '').toLocaleLowerCase('pt-BR');
  const nome = (nota.razao_social ?? '').toLocaleLowerCase('pt-BR');
  const cnpj = (nota.cnpj ?? '').replace(/\D/g, '');
  const casa = (c: Criterio): boolean => {
    const v = c.valor.toLocaleLowerCase('pt-BR');
    if (c.tipo === 'cnpj') return cnpj.includes(c.valor);
    if (c.tipo === 'texto') return numero.includes(v) || nome.includes(v);
    if (!c.exato) return numero.includes(v) || nome.includes(v) || cnpj.includes(v);
    return semZeros(numero) === v || (v.length >= DIGITOS_DE_RAIZ_CNPJ && cnpj.includes(v));
  };
  return [g.fornecedor, g.numero].every(lista => lista.length === 0 || lista.some(casa));
}

/** Parâmetros de central_resumo_consulta (migration 20261127150000). Vazio = chamada de sempre. */
export function parametrosDosTermosParaResumo(guardados: string | null | undefined): { p_textos?: string[]; p_numeros?: string[]; p_cnpjs?: string[] } {
  const termos = lerTermos(guardados);
  const doTipo = (tipo: TipoTermo) => termos.filter(t => t.tipo === tipo).map(t => t.valor);
  const out: { p_textos?: string[]; p_numeros?: string[]; p_cnpjs?: string[] } = {};
  const textos = doTipo('texto');
  const numeros = doTipo('numero');
  const cnpjs = doTipo('cnpj');
  if (textos.length) out.p_textos = textos;
  if (numeros.length) out.p_numeros = numeros;
  if (cnpjs.length) out.p_cnpjs = cnpjs;
  return out;
}
