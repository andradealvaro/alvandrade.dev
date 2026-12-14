// Abrir o arquivo de uma nota em PDF ou foto numa aba nova, direto do Storage (2026-11-10, v2.21.0, aprovado pelo usuário).
//
// Antes: a aba abria /api/nf/[id]/arquivo, uma função da Vercel que conferia o login, lia a nota no banco, baixava o arquivo
// inteiro do Storage e o repassava (três idas aos EUA em fila, mais o tempo da função acordar, e o arquivo atravessando a Vercel).
// Agora: um endereço assinado do Storage (10 min), pedido pelo próprio navegador com a sessão de sempre (a política do Storage
// decide o acesso, como no Espiar, na Revisão e no Baixar), e a aba abre direto nele.
//
// Diferença aceita pelo usuário: ao salvar pelo visualizador do navegador, o nome sugerido é o guardado no Storage (com o prefixo
// interno de 8 letras). Os botões Baixar e Compartilhar do app continuam com o nome amigável. A rota /api/nf/[id]/arquivo continua
// existindo para quem tiver o link antigo. Mesma regra da rota: só PDF e foto abrem na aba; qualquer outro tipo é baixado.
import { supabase } from '@/vitrine/nf/lib/supabase';

const VALIDADE_MS = 8 * 60 * 1000; // o endereço vale 10 min; renova antes
const ABRE_NA_ABA = new Set(['pdf', 'jpg', 'jpeg', 'png']);
const guardados = new Map<string, { url: string; em: number }>();

export function extensaoDoCaminho(path: string): string {
  return path.toLowerCase().split('.').pop() ?? '';
}

/**
 * Endereço assinado do arquivo (para abrir na aba). Compartilhado com o Espiar, então abrir a nota depois de espiá-la não pede de
 * novo. Tipo que não abre na aba vem com "baixar" (o navegador salva em vez de mostrar o conteúdo cru). null = não foi possível.
 */
export async function enderecoAssinado(path: string): Promise<string | null> {
  const g = guardados.get(path);
  if (g && Date.now() - g.em < VALIDADE_MS) return g.url;
  try {
    const opcoes = ABRE_NA_ABA.has(extensaoDoCaminho(path)) ? undefined : { download: true };
    const { data, error } = await supabase.storage.from('notas-fiscais').createSignedUrl(path, 600, opcoes);
    if (error || !data) {
      console.error('[abrirArquivoNota] endereço assinado:', error?.message, error, { path });
      return null;
    }
    guardados.set(path, { url: data.signedUrl, em: Date.now() });
    if (guardados.size > 50) guardados.delete(guardados.keys().next().value as string);
    return data.signedUrl;
  } catch (e) {
    console.error('[abrirArquivoNota] endereço assinado (exceção):', e, { path });
    return null;
  }
}

/**
 * Abre o arquivo. A aba é aberta JÁ no toque (sem isso o bloqueador de janelas barra a aba aberta depois de esperar a rede) e
 * recebe o endereço quando ele chega. false = não deu (aba bloqueada ou endereço indisponível); quem chamou avisa a pessoa.
 */
export async function abrirArquivoDaNota(nf: { id: string; arquivo_final_path?: string | null; storage_path?: string | null }): Promise<boolean> {
  return abrirCaminho(nf.arquivo_final_path ?? nf.storage_path, nf.id);
}

/** Abre o anexo complementar da nota (carta de correção etc.) do mesmo jeito: aba nova, endereço assinado do Storage. */
export async function abrirAnexoDaNota(nf: { id: string; anexo_complementar_path?: string | null }): Promise<boolean> {
  return abrirCaminho(nf.anexo_complementar_path, nf.id);
}

async function abrirCaminho(path: string | null | undefined, id: string): Promise<boolean> {
  if (!path) return false;
  const pronto = guardados.get(path);
  if (pronto && Date.now() - pronto.em < VALIDADE_MS) {
    const aba = window.open(pronto.url, '_blank');
    if (!aba) return false;
    try { aba.opener = null; } catch (e) { console.error('[abrirArquivoNota] soltar aba:', e, { id }); }
    return true;
  }
  const aba = window.open('', '_blank');
  // Bloqueada já no toque: depois de esperar a rede também seria, então nem tenta.
  if (!aba) return false;
  try {
    aba.opener = null; // a página aberta não alcança o app
    aba.document.title = 'Abrindo a nota…';
    aba.document.body.style.cssText = 'font-family:system-ui,sans-serif;color:#6b7390;display:flex;align-items:center;justify-content:center;height:100vh;margin:0';
    aba.document.body.textContent = 'Abrindo a nota…';
  } catch (e) {
    console.error('[abrirArquivoNota] preparar aba:', e, { id });
  }
  const url = await enderecoAssinado(path);
  if (!url) {
    try { aba.close(); } catch (e) { console.error('[abrirArquivoNota] fechar aba:', e, { id }); }
    return false;
  }
  if (aba.closed) return true; // a pessoa fechou a aba antes de o arquivo chegar
  aba.location.replace(url);
  return true;
}
