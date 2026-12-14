// Colunas opcionais das tabelas de NFs (obra e Central), ocultáveis por preferência pessoal
// (localStorage — não sincroniza entre dispositivos de propósito: mesmo padrão simples já usado por
// filtrosSalvos/notasVistas, não precisa do round-trip de banco que tema/densidade/papel de parede
// têm, já que não é uma preferência "de identidade visual" e sim um ajuste pontual de densidade de
// informação). Nº NF, Razão Social, Arquivo/Ações NUNCA entram aqui — são o mínimo pra identificar
// e agir sobre uma nota, ocultar um desses quebraria o uso básico da tela.
export type ColunaId =
  | 'cnpj' | 'emissao' | 'vencimento' | 'valor_bruto' | 'valor_liquido' | 'upload' | 'visto'
  // Só na Central de Notas (consulta cross-obra):
  | 'obra' | 'status';

export const COLUNAS_LABELS: Record<ColunaId, string> = {
  cnpj: 'CNPJ',
  emissao: 'Emissão',
  vencimento: 'Vencimento',
  valor_bruto: 'Valor Bruto',
  valor_liquido: 'Valor Líquido',
  upload: 'Upload',
  visto: 'Visto',
  obra: 'Obra',
  status: 'Status do Fluxo',
};

// Tabela de NFs dentro de uma obra.
export const COLUNAS_TODAS: ColunaId[] = ['cnpj', 'emissao', 'vencimento', 'valor_bruto', 'valor_liquido', 'upload', 'visto'];
// Consulta da Central de Notas.
export const COLUNAS_CENTRAL: ColunaId[] = ['cnpj', 'emissao', 'valor_bruto', 'obra', 'status'];

const CHAVE = 'nfp-colunas-ocultas';
const CHAVE_CENTRAL = 'nfp-colunas-ocultas-central';

function carregar(chave: string, validas: ColunaId[]): Set<ColunaId> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(chave);
    if (!raw) return new Set();
    const lista = JSON.parse(raw);
    return Array.isArray(lista) ? new Set(lista.filter((c): c is ColunaId => validas.includes(c))) : new Set();
  } catch (e) {
    console.error('[colunasTabela] carregar:', e);
    return new Set();
  }
}

function salvar(chave: string, ocultas: Set<ColunaId>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(chave, JSON.stringify([...ocultas]));
  } catch (e) {
    console.error('[colunasTabela] salvar:', e);
  }
}

// "Ajustar à largura da janela" (esconder colunas que não cabem): ligado por padrão. Guardado só quando
// o usuário DESLIGA (valor '0'), pra o padrão continuar sendo o ajuste automático.
const CHAVE_AJUSTE = 'nfp-colunas-ajuste-auto';
export function carregarAjusteAuto(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(CHAVE_AJUSTE) !== '0';
  } catch (e) {
    console.error('[colunasTabela] carregarAjusteAuto:', e);
    return true;
  }
}
export function salvarAjusteAuto(v: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (v) window.localStorage.removeItem(CHAVE_AJUSTE);
    else window.localStorage.setItem(CHAVE_AJUSTE, '0');
  } catch (e) {
    console.error('[colunasTabela] salvarAjusteAuto:', e);
  }
}

export const carregarColunasOcultas = () => carregar(CHAVE, COLUNAS_TODAS);
export const salvarColunasOcultas = (ocultas: Set<ColunaId>) => salvar(CHAVE, ocultas);
export const carregarColunasOcultasCentral = () => carregar(CHAVE_CENTRAL, COLUNAS_CENTRAL);
export const salvarColunasOcultasCentral = (ocultas: Set<ColunaId>) => salvar(CHAVE_CENTRAL, ocultas);
