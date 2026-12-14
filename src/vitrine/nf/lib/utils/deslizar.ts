// Gesto de deslizar a linha (celular): para um lado aprova, para o outro comenta. Regras puras, sem tela, para ter teste.

export type LadoDeslize = 'direita' | 'esquerda';

export const LIMITE_DESLIZE_PX = 80;
export const MAXIMO_DESLIZE_PX = 120;

/** O movimento é um deslize horizontal de verdade (e não uma rolagem para cima ou para baixo)? */
export function ehIntencaoHorizontal(dx: number, dy: number, minimo = 10): boolean {
  return Math.abs(dx) >= minimo && Math.abs(dx) > Math.abs(dy) * 1.5;
}

/** Quanto a linha acompanha o dedo: só para o lado permitido, com um pouco de resistência e um teto. */
export function deslocamentoDaLinha(dx: number, podeDireita: boolean, podeEsquerda: boolean): number {
  if (dx > 0 && !podeDireita) return 0;
  if (dx < 0 && !podeEsquerda) return 0;
  const limitado = Math.max(-MAXIMO_DESLIZE_PX, Math.min(MAXIMO_DESLIZE_PX, dx * 0.9));
  return Math.round(limitado);
}

/** Ao soltar: passou do limite para um lado permitido? Qual ação disparar. */
export function acaoAoSoltar(dx: number, podeDireita: boolean, podeEsquerda: boolean, limite = LIMITE_DESLIZE_PX): LadoDeslize | null {
  if (dx >= limite && podeDireita) return 'direita';
  if (dx <= -limite && podeEsquerda) return 'esquerda';
  return null;
}
