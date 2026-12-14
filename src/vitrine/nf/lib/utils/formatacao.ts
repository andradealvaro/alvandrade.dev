// Exibe o número da NF ignorando zeros à esquerda (000050133 -> 50133)
export function formatNumeroNF(numero: string | null | undefined): string {
  const n = (numero ?? '').trim();
  if (!n) return '';
  return n.replace(/^0+(?=\d)/, '');
}

export function formatCNPJ(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length !== 14) return cnpj;
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

// timeZone fixado em 'America/Sao_Paulo' de propósito: sem isso, o mesmo horário formata
// diferente no servidor (Vercel, roda em UTC) e no navegador (fuso do usuário) — um valor perto da
// meia-noite pode virar um DIA diferente entre os dois. Isso é o que causa mismatch de hidratação
// do React (a página nasce com um HTML no servidor e troca pra outro no cliente assim que
// hidrata) — achado ao investigar por que só a tela nova do Qive (a única que renderiza o DANFE no
// servidor) perdia o modo escuro ao abrir uma NF-e: o mismatch era grande o bastante pra derrubar
// a hidratação da árvore inteira, inclusive a classe 'dark' aplicada via script fora do React.
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
}

// Changelog em tópicos (estilo patch notes de jogo) — cada linha do resumo vira um item de lista;
// aceita "- " ou "• " opcional na frente de cada linha (tanto faz como foi digitado).
export function linhasResumo(resumo: string): string[] {
  return resumo
    .split('\n')
    .map(l => l.trim().replace(/^[-•]\s*/, ''))
    .filter(Boolean);
}

export interface BlocoResumo {
  categoria: string | null; // null = itens sem categoria (changelog antigo, antes das categorias)
  itens: string[];
}

// Agrupa o resumo por categoria (## Novidades / ## Correções / ## Segurança — política definida
// 2026-07-17: changelog é público pra toda a empresa, então sempre categorizado e sem jargão
// técnico) — linhas antes da 1ª categoria (ou changelogs antigos sem `##`) caem num grupo sem
// título, pra não quebrar entradas já publicadas.
export function blocosResumo(resumo: string): BlocoResumo[] {
  const blocos: BlocoResumo[] = [];
  let atual: BlocoResumo = { categoria: null, itens: [] };
  for (const linhaBruta of resumo.split('\n')) {
    const linha = linhaBruta.trim();
    if (!linha) continue;
    const header = linha.match(/^#{1,3}\s*(.+)/);
    if (header) {
      if (atual.categoria !== null || atual.itens.length > 0) blocos.push(atual);
      atual = { categoria: header[1].trim(), itens: [] };
    } else {
      atual.itens.push(linha.replace(/^[-•]\s*/, ''));
    }
  }
  if (atual.itens.length > 0) blocos.push(atual);
  return blocos;
}

/** Linha do changelog que começa com "NOVIDADES:" / "CORRIGIDO:" / "MELHORIAS:" vira etiqueta + texto. */
export function rotuloDaLinha(linha: string): { rotulo: 'Novo' | 'Corrigido' | 'Melhoria' | null; texto: string } {
  const m = linha.match(/^(novidades?|corrigido|corre[cç][oõ]es|melhorias?)\s*:\s*/i);
  if (!m) return { rotulo: null, texto: linha };
  const chave = m[1].toLowerCase();
  const rotulo = chave.startsWith('novidade') ? 'Novo' : chave.startsWith('melhoria') ? 'Melhoria' : 'Corrigido';
  const resto = linha.slice(m[0].length);
  return { rotulo, texto: resto.charAt(0).toUpperCase() + resto.slice(1) };
}

export function parseDateToISO(dateStr: string): string | null {
  if (!dateStr) return null;
  const m = dateStr.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr.substring(0, 10);
  return null;
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
