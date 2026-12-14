// Folha que se arrasta para baixo para fechar (celular): folhas da obra, folha "Mais" e a nota aberta. Regras puras, sem tela, para
// ter teste e as três folhas fecharem do mesmo jeito.

/** Distância que fecha a folha mesmo devagar. */
export const DISTANCIA_FECHAR_PX = 110;
/** Um puxão rápido fecha a partir desta distância... */
export const DISTANCIA_PUXAO_PX = 30;
/** ...quando a velocidade passa disto (px por ms). */
export const VELOCIDADE_PUXAO = 0.6;

/** Quanto a folha acompanha o dedo: só para baixo (para cima ela não sobe). */
export function deslocamentoDaFolha(dy: number): number {
  return dy > 0 ? dy : 0;
}

/** Ao soltar: passou da distância ou foi um puxão rápido? Então fecha; senão a folha volta para o lugar. */
export function deveFecharFolha(dy: number, duracaoMs: number): boolean {
  const velocidade = dy / Math.max(1, duracaoMs);
  return dy > DISTANCIA_FECHAR_PX || (dy > DISTANCIA_PUXAO_PX && velocidade > VELOCIDADE_PUXAO);
}

/** Opacidade do fundo escuro enquanto a folha desce: clareia aos poucos, sem sumir de vez. */
export function opacidadeDoFundo(dy: number, divisor: number, minimo: number, maximo = 1): number {
  return Math.max(minimo, maximo - deslocamentoDaFolha(dy) / divisor);
}
