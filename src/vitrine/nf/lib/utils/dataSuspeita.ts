// Data de emissão suspeita (ano lido errado) e as sugestões de correção da tela de revisão. Regras puras, sem rede.
// A regra de "suspeita" é a mesma da leitura (`emissaoComAnoSuspeito`: mais de 2 anos atrás ou mais de 31 dias no futuro),
// para a tela nunca discordar do motivo que a extração gravou.
import { emissaoComAnoSuspeito } from '@/vitrine/nf/lib/extracao/normalizar';

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A nota está em revisão POR CAUSA da data de emissão implausível? Exige o motivo gravado pela leitura ("A data de emissão lida...")
 * além da data distante: uma nota em revisão por outro motivo (CNPJ ausente, por exemplo) não pode ter a revisão encerrada pelo
 * atalho da data.
 */
export function dataEmissaoSuspeita(
  nf: { status_extracao?: string | null; data_emissao?: string | null; motivo_revisao?: string | null },
  hoje: Date = new Date(),
): boolean {
  if (nf.status_extracao !== 'revisao_necessaria' || !nf.data_emissao) return false;
  if (!/data de emiss/i.test(nf.motivo_revisao ?? '')) return false;
  return emissaoComAnoSuspeito(nf.data_emissao.slice(0, 10), hoje);
}

/** Dia em que a nota entrou no sistema, em horário de Brasília (aaaa-mm-dd). Vazio se a data for inválida. */
export function ymdBrasilia(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function dataExiste(ano: number, mes: number, dia: number): boolean {
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

/**
 * Até duas datas prováveis: o MESMO dia e mês da data lida, no ano em que a nota entrou no sistema e no anterior. Uma nota não
 * pode ter sido emitida depois de entrar, então candidata posterior à entrada é descartada e a busca recua um ano (nota de
 * dezembro lida em outubro). 29/02 só vale em ano bissexto. Nunca devolve a própria data lida.
 */
export function sugestoesDeData(dataEmissao: string, entradaYmd: string): string[] {
  const m = YMD.exec(dataEmissao.slice(0, 10));
  const e = YMD.exec(entradaYmd);
  if (!m || !e) return [];
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  const lida = dataEmissao.slice(0, 10);
  const saida: string[] = [];
  for (let ano = Number(e[1]); ano >= Number(e[1]) - 4 && saida.length < 2; ano--) {
    if (!dataExiste(ano, mes, dia)) continue;
    const ymd = `${String(ano).padStart(4, '0')}-${m[2]}-${m[3]}`;
    if (ymd > entradaYmd || ymd === lida) continue;
    saida.push(ymd);
  }
  return saida;
}

/** aaaa-mm-dd → dd/mm/aaaa (sem passar por Date, para não deslocar o dia por fuso). */
export function dataBR(ymd: string | null | undefined): string {
  const m = ymd ? YMD.exec(ymd.slice(0, 10)) : null;
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/**
 * O texto digitado/escolhido vira uma data aceitável para gravar? Devolve o erro em português, ou null se estiver tudo certo.
 * Não recusa data antiga: nota legítima enviada com atraso precisa poder ter o dígito corrigido; o limite de 2 anos é da leitura
 * automática, não da edição de uma pessoa que olhou o documento.
 */
export function validarDataCorrigida(ymd: string, entradaYmd: string): string | null {
  if (!YMD.test(ymd)) return 'Informe uma data válida.';
  const [a, mes, d] = ymd.split('-').map(Number);
  if (!dataExiste(a, mes, d)) return 'Essa data não existe.';
  if (entradaYmd && ymd > entradaYmd) return 'A nota não pode ser emitida depois do dia em que entrou no sistema.';
  return null;
}
