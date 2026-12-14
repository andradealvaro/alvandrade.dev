// PostgREST trata vírgula como separador de condições dentro de um .or(...) e parênteses como
// agrupamento — um texto de busca digitado pelo usuário contendo esses caracteres podia alterar
// o filtro pretendido (não é uma falha de acesso, a RLS por baixo continua valendo, mas o
// resultado da busca podia sair diferente do esperado). Envolver o valor em aspas duplas faz o
// PostgREST tratá-lo como literal; \ e " dentro do valor precisam ser escapados primeiro.
export function valorFiltroSeguro(valor: string): string {
  return `"${valor.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}
