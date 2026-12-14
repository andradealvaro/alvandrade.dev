// Texto curto da situação do vencimento ao lado da data (tabela de notas da obra, 2026-10-27): "há 48 d" (já
// venceu), "hoje" ou "em 3 d" (próximos 7 dias) — mesma janela e mesma comparação de corVencimento() em
// NFTable.tsx (data como string YYYY-MM-DD, sem fuso; "hoje" é a data UTC, igual ao resto da tabela). Fora da
// janela (sem data ou mais de 7 dias) devolve null e nada é mostrado. `hoje` é parâmetro só pra testar.
export function textoVencimento(dataVencimento: string | null | undefined, hoje: string = hojeVencimento()): string | null {
  if (!dataVencimento) return null;
  const dias = diasAteVencimento(dataVencimento, hoje);
  if (Number.isNaN(dias)) return null;
  if (dias < 0) return `há ${-dias} d`;
  if (dias === 0) return 'hoje';
  if (dias <= 7) return `em ${dias} d`;
  return null;
}

/** O "hoje" das contas de vencimento (tabela, resumo da obra, cartões do celular): a data UTC, como sempre foi. */
export function hojeVencimento(agora: Date = new Date()): string {
  return agora.toISOString().slice(0, 10);
}

/** Dias de `hoje` até o vencimento (negativo = já venceu). Datas YYYY-MM-DD, sem fuso. */
export function diasAteVencimento(dataVencimento: string, hoje: string): number {
  const dia = (d: string) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)));
  return Math.round((dia(dataVencimento) - dia(hoje)) / 86400000);
}
