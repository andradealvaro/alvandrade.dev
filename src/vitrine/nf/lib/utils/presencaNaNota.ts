// Checklist da aprovação pela Adm. de Obras: a pessoa só escolhe o que está presente na nota (CNO, endereço da obra ou os dois).
// Não há mais texto obrigatório ("como a nota foi enviada"). A escolha vira uma frase curta, guardada em
// notas_fiscais.como_nota_foi_enviada (aparece no balão do selo "Aprovado" e na auditoria), sem exigir digitação.

export type PresencaNaNota = 'cno' | 'endereco' | 'ambos';

export const OPCOES_PRESENCA: { valor: PresencaNaNota; rotulo: string }[] = [
  { valor: 'cno', rotulo: 'CNO' },
  { valor: 'endereco', rotulo: 'Endereço' },
  { valor: 'ambos', rotulo: 'Os dois' },
];

export function ehPresenca(v: unknown): v is PresencaNaNota {
  return v === 'cno' || v === 'endereco' || v === 'ambos';
}

/** Texto gravado na nota: o que foi conferido, só o que a pessoa escolheu. */
export function textoPresenca(p: PresencaNaNota): string {
  if (p === 'cno') return 'Conferido: CNO presente na nota';
  if (p === 'endereco') return 'Conferido: endereço da obra presente na nota';
  return 'Conferido: CNO e endereço da obra presentes na nota';
}

/** Resposta antiga (duas caixinhas) convertida na escolha única; nenhuma marcada = sem escolha. */
export function presencaDeCaixinhas(cno: boolean, endereco: boolean): PresencaNaNota | '' {
  if (cno && endereco) return 'ambos';
  if (cno) return 'cno';
  if (endereco) return 'endereco';
  return '';
}
