// Regras puras da busca rápida (Ctrl+K, CommandPalette.tsx): montar o filtro de notas, entender uma chave
// de acesso colada, ordenar com o número exato primeiro, resumir o andamento da nota e achar obras.
// Ficam aqui, fora do componente, para ter teste sem rede.
import { chaveNFeValida } from '@/vitrine/nf/lib/utils/chaveNfe';
import { valorFiltroSeguro } from '@/vitrine/nf/lib/utils/postgrestFilter';
import { formatCNPJ } from '@/vitrine/nf/lib/utils/formatacao';
import { notaProcessada } from '@/vitrine/nf/lib/notasQuery';

export const BUSCA_MIN_CHARS = 3;

/** Remove acentos e passa para minúsculas, para comparar texto digitado com nomes de obra. */
export function normalizarBusca(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * Chave de acesso de 44 dígitos (com ou sem espaços/pontos) colada na busca: devolve o CNPJ do emitente e
 * o número da nota, que é o que a tabela guarda (a chave em si não é coluna de notas_fiscais). Só aceita
 * chave com dígito verificador válido, para um número de 44 dígitos qualquer não virar filtro errado.
 */
export function lerChaveColada(q: string): { cnpj: string; numero: string } | null {
  const digitos = q.replace(/\D/g, '');
  if (digitos.length !== 44 || !chaveNFeValida(digitos)) return null;
  const numero = digitos.slice(25, 34).replace(/^0+/, '');
  if (!numero) return null;
  return { cnpj: digitos.slice(6, 20), numero };
}

/**
 * Cláusulas do `.or()` do PostgREST para achar notas pelo texto digitado: número, razão social e CNPJ,
 * a mesma regra da Central de Notas. Chave colada vira busca por número + CNPJ do emitente.
 */
export function clausulasBuscaNotas(q: string): string[] {
  const texto = q.trim();
  const chave = lerChaveColada(texto);
  if (chave) {
    // Parte das notas antigas guarda o CNPJ com pontuação: cobre os dois formatos (como a busca do leitor de nota).
    return [`and(numero_nf.ilike.%${chave.numero}%,or(cnpj.ilike.%${chave.cnpj}%,cnpj.eq.${valorFiltroSeguro(formatCNPJ(chave.cnpj))}))`];
  }
  const digitos = texto.replace(/\D/g, '');
  const clausulas = [
    `numero_nf.ilike.${valorFiltroSeguro('%' + texto + '%')}`,
    `razao_social.ilike.${valorFiltroSeguro('%' + texto + '%')}`,
  ];
  if (digitos.length >= BUSCA_MIN_CHARS) {
    clausulas.push(`numero_nf.ilike.%${digitos}%`);
    clausulas.push(`cnpj.ilike.%${digitos}%`);
    // CNPJ completo digitado: também casa com o guardado com pontuação.
    if (digitos.length === 14) clausulas.push(`cnpj.eq.${valorFiltroSeguro(formatCNPJ(digitos))}`);
  }
  return clausulas;
}

const semZeros = (s: string | null | undefined) => (s ?? '').replace(/\D/g, '').replace(/^0+/, '');

/** Número igual ao digitado vem primeiro ("1234" antes de "51234"); o resto mantém a ordem recebida. */
export function numeroExatoPrimeiro<T extends { numero_nf: string | null }>(notas: T[], q: string): T[] {
  const alvo = semZeros(lerChaveColada(q)?.numero ?? q);
  if (!alvo) return notas;
  const exatas: T[] = [];
  const outras: T[] = [];
  for (const n of notas) (semZeros(n.numero_nf) === alvo ? exatas : outras).push(n);
  return [...exatas, ...outras];
}

export type AndamentoNota = 'cancelada' | 'processada' | 'aguardando_escritorio' | 'aguardando_obra';

export function andamentoDaNota(nf: {
  cancelada?: boolean | null;
  status_proc_obra?: string | null;
  status_proc_escritorio?: string | null;
  responsavel_escritorio?: string | null;
}): AndamentoNota {
  if (nf.cancelada) return 'cancelada';
  if (notaProcessada(nf)) return 'processada';
  return nf.status_proc_obra === 'realizado' || nf.status_proc_obra === 'dispensado' ? 'aguardando_escritorio' : 'aguardando_obra';
}

export const ROTULO_ANDAMENTO: Record<AndamentoNota, string> = {
  cancelada: 'cancelada',
  processada: 'processada',
  aguardando_escritorio: 'aguarda o escritório',
  aguardando_obra: 'aguarda a obra',
};

export interface ObraBusca {
  id: string;
  slug: string;
  nome: string;
  cliente: string | null;
  codigo: string | null;
}

/** Obras cujo nome, cliente ou código contém o texto (sem acento nem maiúsculas). Nome que começa com o texto vem antes. */
export function buscarObras(obras: ObraBusca[], q: string, limite = 4): ObraBusca[] {
  const alvo = normalizarBusca(q);
  if (alvo.length < 2) return [];
  const achadas = obras.filter(o =>
    normalizarBusca(o.nome).includes(alvo)
    || normalizarBusca(o.cliente ?? '').includes(alvo)
    || normalizarBusca(o.codigo ?? '').includes(alvo));
  achadas.sort((a, b) => Number(normalizarBusca(b.nome).startsWith(alvo)) - Number(normalizarBusca(a.nome).startsWith(alvo)));
  return achadas.slice(0, limite);
}
