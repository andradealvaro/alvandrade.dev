// Motivo da revisão em poucas palavras, para o cartão e a linha da lista: quem passa os olhos vê "CNPJ não identificado" sem abrir a
// nota. O texto completo continua em `motivo_revisao` (mostrado na tela Revisar). Reconhece as frases que a extração grava (ver
// lib/extracao/normalizar.ts, fotoNota.ts, registrarNF.ts, route.ts de extract-nf); frase nova ou desconhecida cai no genérico, nunca
// inventa um motivo. Função pura: motivoRevisao.test.ts guarda as frases reais para quem mudar o texto lá perceber aqui.

const semAcento = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const REGRAS: { quando: (t: string) => boolean; curto: string }[] = [
  { quando: t => t.includes('chave de acesso lida') && t.includes('digito verificador'), curto: 'Chave de acesso com dígito errado' },
  { quando: t => t.includes('cnpj') && (t.includes('digito verificador') || t.includes('invalido')), curto: 'CNPJ com dígito inválido' },
  { quando: t => t.includes('cnpj do emitente nao identificado'), curto: 'CNPJ do fornecedor não identificado' },
  { quando: t => t.includes('numero da nf nao identificado'), curto: 'Número da NF não identificado' },
  { quando: t => t.includes('numero foi lido da imagem'), curto: 'Número lido da foto: confira' },
  { quando: t => t.includes('data de emissao') && t.includes('distante'), curto: 'Data de emissão suspeita' },
  { quando: t => t.includes('soma dos itens'), curto: 'Valor não bate com os itens' },
  { quando: t => t.includes('lida de uma foto'), curto: 'Lida de foto: confira os dados' },
  { quando: t => t.includes('sem extracao automatica') || t.includes('nao foi possivel'), curto: 'Leitura automática falhou: preencher à mão' },
];

/** Frase curta para o motivo da revisão. `status` 'erro' sem motivo conhecido vira "Leitura falhou"; senão, "Conferir os dados". */
export function motivoCurto(motivo: string | null | undefined, status?: string | null): string {
  const t = semAcento((motivo ?? '').trim());
  if (t) {
    for (const r of REGRAS) if (r.quando(t)) return r.curto;
  }
  return status === 'erro' ? 'Leitura falhou' : 'Conferir os dados';
}
