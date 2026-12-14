// Girar a nota (2026-11-30): grava uma versão girada do PDF e passa a exibir essa versão (notas_fiscais.arquivo_final_path). O
// arquivo enviado (storage_path) nunca muda. Só o ângulo das páginas é alterado: o conteúdo não é reprocessado.
import type { NotaFiscal } from '@/vitrine/nf/types';

export const anguloNormalizado = (a: number) => ((a % 360) + 360) % 360;

type NotaComArquivo = Pick<NotaFiscal, 'storage_path' | 'arquivo_final_path' | 'nome_arquivo_original'>;

/** As permissões que deixam trocar o arquivo de uma nota (anexar e girar), as mesmas que o gatilho do banco confere. */
const PERMISSOES_DE_ARQUIVO = [
  'pode_alterar_status_obra', 'pode_processar_suprimentos', 'pode_processar_contratos', 'pode_processar_financeiro',
  'pode_processar_rh', 'pode_alterar_status_medicao', 'pode_alterar_status_engenharia',
] as const;

export function podeTrocarArquivo(permissoes: Partial<Record<(typeof PERMISSOES_DE_ARQUIVO)[number], boolean | null>> | null | undefined): boolean {
  return PERMISSOES_DE_ARQUIVO.some(p => !!permissoes?.[p]);
}

/** Dá para girar? Só PDF; nota que nasceu em XML não tem digitalização para endireitar. */
export function podeGirar(nf: NotaComArquivo): boolean {
  const exibido = nf.arquivo_final_path ?? nf.storage_path ?? '';
  const nasceuXml = /\.xml$/i.test(nf.nome_arquivo_original ?? '') || /\.xml$/i.test(nf.storage_path ?? '');
  return /\.pdf$/i.test(exibido) && !nasceuXml;
}

/** Caminho da versão girada: pasta da obra atual (é a que a permissão do Storage confere), nome com um prefixo novo. */
export function caminhoGirado(atual: string, obraId: string, unico: string, agora: Date = new Date()): string {
  const nome = (atual.split('/').pop() ?? 'nota')
    .replace(/\.pdf$/i, '')
    .replace(/^[0-9a-f]{8}_/i, '')
    .replace(/(_girada)+$/, '') || 'nota';
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  return `obras/${obraId}/${ano}/${mes}/${unico}_${nome}_girada.pdf`;
}

/**
 * Opções do pdf.js para DESENHAR a prévia. `isOffscreenCanvasSupported: false` é obrigatório: com o padrão, a página de um PDF
 * digitalizado (uma foto JPEG por página) saía toda em branco, sem erro nenhum (medido em notas reais no Chrome, 2026-11-30).
 */
export const OPCOES_DESENHO = { isEvalSupported: false, isOffscreenCanvasSupported: false } as const;

/** Soma `delta` graus (múltiplo de 90) à rotação de todas as páginas. PDF protegido por senha lança erro. */
export async function girarPdf(bytes: ArrayBuffer | Uint8Array, delta: number): Promise<Uint8Array> {
  if (delta % 90 !== 0) throw new Error(`rotação inválida: ${delta}`);
  // Vitrine: girar a nota grava um PDF novo no Storage, o que não existe aqui.
  void bytes;
  throw new Error('Indisponível na vitrine');
}
