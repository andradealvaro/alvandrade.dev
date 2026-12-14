// Vibração curta de confirmação (Vibration API). Só tem efeito em navegadores de Android: o iPhone não
// oferece vibração para sites em nenhum navegador, e computador não tem motor. Por isso é um reforço
// discreto do aviso visual (toast), nunca a única confirmação. Ligada por padrão; a pessoa desliga em
// Minha conta > Aparência. Também fica quieta com "Reduzir animações" ligado.
export type PadraoHaptico = 'sucesso' | 'erro' | 'aviso' | 'toque';

export const CHAVE_HAPTICO = 'nf-processor-haptico';

// Sucesso: um toque seco de 15 ms. Erro: três toques curtos, que se distinguem sem olhar a tela.
export const PADROES_HAPTICOS: Record<PadraoHaptico, number | number[]> = {
  sucesso: 15,
  erro: [40, 60, 40],
  // Aviso novo na pílula de notificação: dois toques curtos, diferente do sucesso (um) e do erro (três).
  aviso: [20, 50, 20],
  // Toque leve (8 ms): trocar de aba, abrir o leitor, passar do ponto de um gesto. Bem mais fraco que o sucesso.
  toque: 8,
};

export interface AmbienteHaptico {
  suportado: boolean;
  /** Valor guardado no navegador: 'desligado' quando a pessoa desligou; qualquer outra coisa = ligado. */
  preferencia: string | null;
  reduzirMovimentoDoApp: boolean;
}

export function deveVibrar(env: AmbienteHaptico): boolean {
  return env.suportado && env.preferencia !== 'desligado' && !env.reduzirMovimentoDoApp;
}

export function vibracaoSuportada(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

/** O aparelho tem tela de toque como ponteiro principal (celular, tablet)? Computador, mesmo com tela de toque, não. */
export function aparelhoDeToque(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  } catch (e) {
    console.error('[haptico] aparelhoDeToque:', e);
    return false;
  }
}

/**
 * A opção "Vibrar ao concluir uma ação" só aparece onde a vibração faz sentido: o Chrome de computador também
 * tem a função `navigator.vibrate` (sem motor, não faz nada), então checar só o suporte mostrava a opção à toa.
 */
export function deveMostrarOpcaoHaptico(suportado: boolean, aparelhoComToque: boolean): boolean {
  return suportado && aparelhoComToque;
}

export function lerPreferenciaHaptico(): string | null {
  try {
    return window.localStorage.getItem(CHAVE_HAPTICO);
  } catch (e) {
    console.error('[haptico] lerPreferencia:', e);
    return null;
  }
}

export function salvarPreferenciaHaptico(ligado: boolean): void {
  try {
    if (ligado) window.localStorage.removeItem(CHAVE_HAPTICO);
    else window.localStorage.setItem(CHAVE_HAPTICO, 'desligado');
  } catch (e) {
    console.error('[haptico] salvarPreferencia:', e);
  }
}

/** Vibra se o aparelho suporta e a pessoa não desligou. Nunca lança: falha vira só um log. */
export function vibrar(padrao: PadraoHaptico): void {
  try {
    if (typeof window === 'undefined') return;
    const permitido = deveVibrar({
      suportado: vibracaoSuportada(),
      preferencia: lerPreferenciaHaptico(),
      reduzirMovimentoDoApp: document.documentElement.classList.contains('reduzir-movimento'),
    });
    if (permitido) navigator.vibrate(PADROES_HAPTICOS[padrao]);
  } catch (e) {
    console.error('[haptico] vibrar:', e);
  }
}
