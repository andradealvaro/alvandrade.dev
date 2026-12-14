// Nota de serviço (NFS-e nacional): a chave de 50 dígitos traz o CNPJ do prestador, o número da nota e o ano/mês de emissão.
// Quando ela vem de uma fonte exata (QR code do documento ou texto nativo do PDF), vale mais que a leitura do modelo, do mesmo
// jeito que a chave de 44 dígitos da NF-e. Regras puras. Nunca usar com texto de OCR: o dígito verificador da chave não é
// conferido (fórmula não confirmada), então um dígito trocado no número passaria.
import { cnpjIgnorado, cnpjValido } from '@/vitrine/nf/lib/utils/chaveNfe';
import { interpretarLeitura, type LeituraNota } from '@/vitrine/nf/lib/utils/escanearNota';
import type { DadosExtraidos } from '@/vitrine/nf/types';

export type ChaveNfse = Extract<LeituraNota, { ok: true }>;

export const MOTIVO_NFSE_INCOMPLETA = 'Número e CNPJ vieram da chave da nota de serviço. Confira o fornecedor e o valor, que não foram lidos.';

// Corrida (no link do QR ou no texto) ou em blocos de 4 com um bloco final de 2, como alguns PDFs imprimem.
const PADROES = [/(?<!\d)\d{50}(?!\d)/g, /(?<!\d)(?:\d{4}[ \t]+){12}\d{2}(?!\d)/g];

/**
 * A chave de NFS-e dos textos, só quando há UMA: documento que cita outra nota (substituída, por exemplo) traz duas chaves e aí
 * não dá para saber qual é a dele. CNPJ com dígito verificador inválido, ou do próprio cliente, não serve.
 */
export function chaveDaNfse(textos: string[]): ChaveNfse | null {
  const achadas = new Map<string, ChaveNfse>();
  for (const texto of textos) {
    for (const padrao of PADROES) {
      for (const m of (texto ?? '').matchAll(padrao)) {
        const leitura = interpretarLeitura(m[0]);
        if (leitura.ok && leitura.tipo === 'nfse' && cnpjValido(leitura.cnpj) && !cnpjIgnorado(leitura.cnpj)) achadas.set(leitura.chave, leitura);
      }
    }
  }
  return achadas.size === 1 ? Array.from(achadas.values())[0] : null;
}

/** Ano e mês da data vêm da chave (AAMM); o dia não está nela, então fica o que foi lido. Sem data lida, continua sem data. */
export function dataComMesDaChave(data: string, anoMes: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  if (!m) return data;
  const ano = 2000 + Number(anoMes.slice(0, 2));
  const mes = Number(anoMes.slice(2, 4));
  if (Number(m[1]) === ano && Number(m[2]) === mes) return data;
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const dia = Math.min(Number(m[3]), ultimoDia);
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function aplicarChaveNfse(d: DadosExtraidos, chave: ChaveNfse): DadosExtraidos {
  const completo = !!d.razao_social && !!d.valor_bruto;
  return {
    ...d,
    cnpj: chave.cnpj,
    numero_nf: chave.numero,
    data_emissao: dataComMesDaChave(d.data_emissao, chave.anoMes),
    // O campo é da chave de 44 dígitos: um pedaço da chave de 50 ali só confundiria quem revisa.
    chave_de_acesso_nf: '',
    status_extracao: completo ? 'sucesso' : 'revisao_necessaria',
    motivo_revisao: completo ? '' : MOTIVO_NFSE_INCOMPLETA,
  };
}
