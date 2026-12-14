// Preferências do leitor de nota guardadas neste aparelho (localStorage): última resposta do checklist da aprovação, som
// ao ler, tutorial e explicação da câmera já vistos. Funções puras sobre um "armazenamento" injetável, para ter teste;
// qualquer falha de leitura/gravação (modo privado, bloqueio) vira o valor padrão, nunca quebra o leitor.

import { ehPresenca, presencaDeCaixinhas, type PresencaNaNota } from './presencaNaNota';

type Armazenamento = Pick<Storage, 'getItem' | 'setItem'>;

export const CHAVE_CHECKLIST_LEITOR = 'nfp-leitor-checklist';
export const CHAVE_SOM_LEITOR = 'nfp-leitor-som';
export const CHAVE_TUTORIAL_LEITOR = 'nfp-leitor-tutorial-visto';
export const CHAVE_CAMERA_EXPLICADA = 'nfp-leitor-camera-explicada';

export interface ChecklistLembrado { presenca: PresencaNaNota | '' }
export const CHECKLIST_VAZIO: ChecklistLembrado = { presenca: '' };

/** Última escolha do checklist da Adm. de Obras (CNO, endereço ou os dois), para vir marcada. Aceita a resposta antiga de duas caixinhas. */
export function lerChecklist(a: Armazenamento | null): ChecklistLembrado {
  try {
    const bruto = a?.getItem(CHAVE_CHECKLIST_LEITOR);
    if (!bruto) return CHECKLIST_VAZIO;
    const j = JSON.parse(bruto) as { presenca?: unknown; cno?: unknown; endereco?: unknown };
    if (ehPresenca(j.presenca)) return { presenca: j.presenca };
    return { presenca: presencaDeCaixinhas(j.cno === true, j.endereco === true) };
  } catch (e) {
    console.error('[leitorPreferencias] ler checklist:', e);
    return CHECKLIST_VAZIO;
  }
}

export function salvarChecklist(a: Armazenamento | null, c: ChecklistLembrado): void {
  try {
    a?.setItem(CHAVE_CHECKLIST_LEITOR, JSON.stringify({ presenca: c.presenca }));
  } catch (e) {
    console.error('[leitorPreferencias] salvar checklist:', e);
  }
}

/** O checklist só libera a aprovação com a escolha feita (CNO, endereço ou os dois). */
export function checklistCompleto(c: ChecklistLembrado): boolean {
  return c.presenca !== '';
}

/** Som ao ler: desligado por padrão (é opcional, na Minha conta). */
export function lerSomLigado(a: Armazenamento | null): boolean {
  try { return a?.getItem(CHAVE_SOM_LEITOR) === 'ligado'; } catch (e) { console.error('[leitorPreferencias] ler som:', e); return false; }
}
export function salvarSomLigado(a: Armazenamento | null, ligado: boolean): void {
  try { a?.setItem(CHAVE_SOM_LEITOR, ligado ? 'ligado' : 'desligado'); } catch (e) { console.error('[leitorPreferencias] salvar som:', e); }
}

function lerMarca(a: Armazenamento | null, chave: string): boolean {
  try { return a?.getItem(chave) === '1'; } catch (e) { console.error('[leitorPreferencias] ler marca:', e, { chave }); return false; }
}
function salvarMarca(a: Armazenamento | null, chave: string): void {
  try { a?.setItem(chave, '1'); } catch (e) { console.error('[leitorPreferencias] salvar marca:', e, { chave }); }
}

export const tutorialJaVisto = (a: Armazenamento | null) => lerMarca(a, CHAVE_TUTORIAL_LEITOR);
export const marcarTutorialVisto = (a: Armazenamento | null) => salvarMarca(a, CHAVE_TUTORIAL_LEITOR);
export const cameraJaExplicada = (a: Armazenamento | null) => lerMarca(a, CHAVE_CAMERA_EXPLICADA);
export const marcarCameraExplicada = (a: Armazenamento | null) => salvarMarca(a, CHAVE_CAMERA_EXPLICADA);
