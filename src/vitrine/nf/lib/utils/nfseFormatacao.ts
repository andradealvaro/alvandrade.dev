import { formatCurrency } from './formatacao';

// Formatação dos campos da NFS-e para a visualização. Regra do documento: só aparece o que o XML trouxe. Campo ausente
// vira "—" (nunca R$ 0,00, "Não" ou outro valor que o XML não informou), porque a nota vai para o financeiro e a direção.

export const SEM_DADO = '—';

/** Texto da tag do XML (ex.: "21000.00") em reais; ausente ou ilegível vira "—". Zero informado no XML continua R$ 0,00. */
export function moedaOuTraco(valor: string | null | undefined): string {
  if (valor === null || valor === undefined || valor.trim() === '') return SEM_DADO;
  const n = Number(valor);
  return Number.isFinite(n) ? formatCurrency(n) : SEM_DADO;
}

export function simNaoOuTraco(valor: boolean | null | undefined): string {
  if (valor === true) return 'Sim';
  if (valor === false) return 'Não';
  return SEM_DADO;
}

/** "2026-10-01" -> "01/10/2026" (só troca a ordem, sem fuso); qualquer outro formato aparece como veio; vazio vira "—". */
export function dataXmlOuTraco(valor: string | null | undefined): string {
  if (!valor || valor.trim() === '') return SEM_DADO;
  const m = valor.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : valor.trim();
}

/** Texto exato do XML ou "—" quando vazio. */
export function textoOuTraco(valor: string | null | undefined): string {
  return valor && valor.trim() !== '' ? valor.trim() : SEM_DADO;
}

/** Número do XML (ex.: quantidade "2.0000") em pt-BR com o mínimo de casas dado; ausente ou ilegível vira "—". */
export function numeroOuTraco(valor: string | null | undefined, casasMinimas = 2, casasMaximas = 4): string {
  if (valor === null || valor === undefined || valor.trim() === '') return SEM_DADO;
  const n = Number(valor);
  return Number.isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: casasMinimas, maximumFractionDigits: Math.max(casasMinimas, casasMaximas) }) : SEM_DADO;
}

/**
 * Alíquota como veio no XML. Com "%" só quando a unidade é inequívoca: 1 ou mais já é percentual (ex.: "4.3500" = 4,35%).
 * Entre 0 e 1 (ex.: "0.0435") pode ser fração ou percentual conforme a prefeitura, então aparece só o número do XML, sem
 * unidade, em vez de afirmar algo que a nota não diz. Zero é zero nas duas formas.
 */
export function aliquotaOuTraco(valor: string | null | undefined): string {
  if (valor === null || valor === undefined || valor.trim() === '') return SEM_DADO;
  const n = Number(valor);
  if (!Number.isFinite(n)) return SEM_DADO;
  if (n === 0) return '0%';
  return n >= 1 ? `${valor.trim()}%` : valor.trim();
}
