// Ações do menu da nota que abrem uma janela da tela da obra. O menu avisa por um evento do navegador (como o botão de escanear),
// sem passar mais uma função por cada nível da tabela.
import type { NotaFiscal } from '@/vitrine/nf/types';

export const EVENTO_GIRAR_NOTA = 'nfp-girar-nota';
export const EVENTO_LEMBRAR_NOTA = 'nfp-lembrar-nota';

export function pedirNaTela(evento: string, nf: NotaFiscal) {
  window.dispatchEvent(new CustomEvent<NotaFiscal>(evento, { detail: nf }));
}
