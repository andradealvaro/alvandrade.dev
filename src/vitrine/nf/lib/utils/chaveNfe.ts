// Correções determinísticas usadas no pipeline de extração de NF (src/app/api/extract-nf/route.ts)
// — extraídas pra cá (2026-07-27, achado da revisão técnica) porque eram funções puras/sem I/O
// presas dentro de uma rota de 1100+ linhas, o que impedia testá-las isoladamente. Checksum
// errado aqui (chave de acesso, CNPJ, boleto) gera dado fiscal errado silenciosamente — o tipo de
// bug mais caro de não pegar cedo. Ver chaveNfe.test.ts para os testes unitários.

// Valida o dígito verificador (mod-11) da chave de acesso NF-e/NFC-e (44 dígitos)
export function chaveNFeValida(chave: string): boolean {
  if (!/^\d{44}$/.test(chave)) return false;
  const corpo = chave.slice(0, 43);
  let peso = 2, soma = 0;
  for (let i = corpo.length - 1; i >= 0; i--) {
    soma += parseInt(corpo[i], 10) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  const dv = resto === 0 || resto === 1 ? 0 : 11 - resto;
  return dv === parseInt(chave[43], 10);
}

// Códigos IBGE das UFs (dígitos 1-2 da chave) e modelos de documento fiscal com chave de 44 dígitos (dígitos 21-22):
// 55 NF-e, 57 CT-e, 59 CF-e SAT, 62 NFCom, 63 BP-e, 65 NFC-e, 66 NF3e (energia), 67 CT-e OS.
const UFS_IBGE = new Set('11 12 13 14 15 16 17 21 22 23 24 25 26 27 28 29 31 32 33 35 41 42 43 50 51 52 53'.split(' '));
const MODELOS_NOTA = new Set(['55', '57', '59', '62', '63', '65', '66', '67']);

// O DV sozinho não basta: 1 em cada 10 sequências aleatórias de 44 dígitos passa nele. Para derivar CNPJ e número da
// chave ela também precisa ter UF, mês, modelo e CNPJ (ou CPF, emitente pessoa física: "000" + CPF) que existam. Achado
// real 2026-11-26: um pedaço da chave de 50 dígitos da NFS-e nacional passava como NF-e e gravava um CNPJ inválido, o
// que tirou uma nota confidencial da trava (que compara o CNPJ).
export function chaveDeNotaPlausivel(chave: string): boolean {
  if (!chaveNFeValida(chave)) return false;
  const mes = Number(chave.slice(4, 6));
  if (!UFS_IBGE.has(chave.slice(0, 2)) || mes < 1 || mes > 12 || !MODELOS_NOTA.has(chave.slice(20, 22))) return false;
  const emitente = chave.slice(6, 20);
  return cnpjValido(emitente) || (emitente.startsWith('000') && cpfValido(emitente.slice(3)));
}

// Valida os 2 dígitos verificadores do CPF (mod-11)
function cpfValido(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const dv = (n: number): number => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += parseInt(cpf[i], 10) * (n + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return dv(9) === parseInt(cpf[9], 10) && dv(10) === parseInt(cpf[10], 10);
}

// Valida o DV geral (módulo 11) do código de barras de boleto FEBRABAN de cobrança (44 díg.).
// Estrutura: 1-3 banco | 4 moeda | 5 DV geral | 6-9 fator venc. | 10-19 valor | 20-44 campo livre.
// O DV (pos. 5, índice 4) é mod-11 sobre as outras 43 posições, pesos 2..9 cíclicos da direita p/
// esquerda; resto 0/10/11 → DV 1. Distingue boleto de chave de NF-e (que usa outro mod-11).
export function boletoFebrabanValido(c: string): boolean {
  if (!/^\d{44}$/.test(c)) return false;
  const semDv = c.slice(0, 4) + c.slice(5);   // 43 díg, sem a posição do DV
  let peso = 2, soma = 0;
  for (let i = semDv.length - 1; i >= 0; i--) {
    soma += parseInt(semDv[i], 10) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  const dv = resto === 0 || resto === 10 ? 1 : 11 - resto;
  return dv === parseInt(c[4], 10);
}

// Extrai o VALOR (R$) do código de barras de boleto FEBRABAN (posições 10-19 = valor × 100).
// Fonte determinística — imune a erro de leitura visual. '' se o boleto for inválido ou valor zero
// (boletos sem valor impresso, ex: alguns carnês, têm 0000000000 → não confiável).
export function valorDoBoleto(c: string): string {
  if (!boletoFebrabanValido(c)) return '';
  const centavos = parseInt(c.slice(9, 19), 10);
  if (!centavos) return '';
  return (centavos / 100).toFixed(2);
}

// Valida os 2 dígitos verificadores do CNPJ (mod-11)
export function cnpjValido(cnpj: string): boolean {
  if (!/^\d{14}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false;
  const calc = (base: string): number => {
    let peso = base.length - 7, soma = 0;
    for (let i = 0; i < base.length; i++) {
      soma += parseInt(base[i], 10) * peso;
      peso = peso === 2 ? 9 : peso - 1;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const dv1 = calc(cnpj.slice(0, 12));
  const dv2 = calc(cnpj.slice(0, 12) + dv1);
  return dv1 === parseInt(cnpj[12], 10) && dv2 === parseInt(cnpj[13], 10);
}

// Rótulos que indicam o CLIENTE (não o emitente) próximos a um CNPJ
const CLIENTE_KW = /(cliente|tomador|destinat|sacado|pagador|contratante|comprador|consumidor)/i;

export interface CnpjMatch { cnpj: string; index: number; }

// CNPJs válidos (mod-11) no texto, com a posição onde aparecem
export function cnpjMatchesNoTexto(texto: string): CnpjMatch[] {
  const re = /\d{2}[.\s]?\d{3}[.\s]?\d{3}[/\s]?\d{4}[-\s]?\d{2}/g;
  const out: CnpjMatch[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(texto)) !== null) {
    const d = m[0].replace(/\D/g, '');
    if (d.length === 14 && cnpjValido(d)) out.push({ cnpj: d, index: m.index });
  }
  return out;
}

const unicos = (arr: string[]): string[] => Array.from(new Set(arr));

// Solidum (cliente padrão) + extras opcionais via env CNPJS_IGNORAR (separados por vírgula).
const CNPJS_IGNORAR = new Set<string>(
  ['31199466000191', ...(process.env.CNPJS_IGNORAR ?? '').split(',')]
    .map(c => c.replace(/\D/g, '')).filter(Boolean),
);

// Corrige/desambigua o CNPJ usando o texto do PDF (determinístico):
// 1) prioriza CNPJs do EMITENTE (ignora os precedidos por rótulo de cliente/tomador);
// 2) se o LLM acertou a raiz (8 primeiros dígitos) mas errou o final, casa pelo prefixo.
export function corrigirCnpjPorTexto(llm: string, texto: string): string {
  const matches = cnpjMatchesNoTexto(texto);
  if (matches.length === 0) return llm;

  const emitente = unicos(
    matches.filter(x => !CLIENTE_KW.test(texto.slice(Math.max(0, x.index - 110), x.index))).map(x => x.cnpj),
  ).filter(c => !CNPJS_IGNORAR.has(c));
  const todos = unicos(matches.map(x => x.cnpj)).filter(c => !CNPJS_IGNORAR.has(c));

  const escolher = (lista: string[]): string | null => {
    if (lista.length === 0) return null;
    if (llm && cnpjValido(llm) && lista.includes(llm)) return llm;          // LLM já acertou
    if (llm && llm.length >= 8) {
      const porPrefixo = lista.find(c => c.slice(0, 8) === llm.slice(0, 8)); // mesma raiz → corrige o final
      if (porPrefixo) return porPrefixo;
    }
    if (lista.length === 1) return lista[0];                                 // candidato único
    return null;
  };

  // Tenta primeiro entre os do emitente; depois entre todos; senão mantém o do LLM
  return escolher(emitente) ?? escolher(todos) ?? llm;
}

export function cnpjIgnorado(cnpj: string): boolean {
  return CNPJS_IGNORAR.has(cnpj);
}

// 44 dígitos de chave de acesso válida encontrada no texto
// CT-e / DACTE (conhecimento de transporte): modelo 57 (CT-e) e 67 (CT-e OS) nas posições 21-22 da chave. A chave do
// CT-e tem a MESMA estrutura e o MESMO DV da de NF-e, então o checksum não distingue as duas.
const MODELOS_CTE = ['57', '67'];

export function textoEhCte(texto: string): boolean {
  return /DACTE|CONHECIMENTO\s+DE\s+TRANSPORTE|\bCT-?E\b/i.test(texto);
}

// Todas as chaves distintas e plausíveis (ver chaveDeNotaPlausivel, e que não são boleto) em ordem de aparição. O texto é compactado (sem
// espaço, ponto ou hífen), então a chave impressa em grupos de 4 dígitos também é achada.
function chavesValidasNoTexto(texto: string): string[] {
  const compact = texto.replace(/[\s.\-]/g, '');
  const runs = compact.match(/\d{44}/g) ?? [];
  return [...new Set(runs.filter(c => chaveDeNotaPlausivel(c) && !boletoFebrabanValido(c)))];
}

// Chave do PRÓPRIO CT-e quando o texto é de um CT-e: um DACTE lista, em "Documentos originários", as chaves das NF-e
// transportadas (já cadastradas como notas) ANTES de imprimir a sua própria chave. Pegar a primeira chave do texto
// derivava o número e o CNPJ de uma NF-e transportada (achado real 2026-11-16: CT-e 563 da NHJ lido como NF 10434, o
// que colidia com a NF 10434 já cadastrada e dava "Duplicata bloqueada"). Só devolve quando há UMA chave de modelo 57/67.
export function chaveCteNoTexto(texto: string): string {
  if (!textoEhCte(texto)) return '';
  const proprias = chavesValidasNoTexto(texto).filter(c => MODELOS_CTE.includes(c.slice(20, 22)));
  return proprias.length === 1 ? proprias[0] : '';
}

// Se o texto é de um CT-e e a chave que temos NÃO é de CT-e (ex: o modelo leu a chave de uma NF-e da lista de documentos
// originários), troca pela chave do próprio CT-e. Em qualquer outro caso devolve a chave recebida, sem mudar nada.
export function preferirChaveDoCte(chave: string, texto: string): string {
  if (chave && MODELOS_CTE.includes(chave.slice(20, 22))) return chave;
  return chaveCteNoTexto(texto) || chave;
}

export function chaveNoTexto(texto: string): string {
  // Ignora um 44-dígitos que passa TAMBÉM no checksum de boleto FEBRABAN — texto puro não tem sinal
  // de "tipo de código de barras" (diferente do caminho de imagem, onde o zbar já informa Code-128
  // vs I25 antes de sequer chegar aqui), então o cross-checksum é o único jeito de desambiguar.
  // Achado real 2026-09-08: sem isso, um número sintético passava nos dois checksums e
  // corrigirComTexto usava ele pra sobrescrever CNPJ/número corretos com dado de boleto.
  const validas = chavesValidasNoTexto(texto);
  return chaveCteNoTexto(texto) || (validas[0] ?? '');
}

// Primeira chave de 44 dígitos plausível (ver chaveDeNotaPlausivel) encontrada numa lista de textos decodificados.
// Sem cross-check de boleto aqui de propósito — os dois usos atuais (QR e Code-128 já filtrado por
// tipo em lerChaveDeImagem) já garantem por outro meio que é uma chave de NF, não um boleto; aplicar
// o mesmo filtro aqui rejeitava chave de NF-e legítima que por coincidência também passa no checksum
// de boleto (achado real 2026-09-08, revisão cruzada).
export const primeiraChaveValida = (textos: string[]): string =>
  textos.flatMap(t => t.match(/\d{44}/g) ?? []).find(c => chaveDeNotaPlausivel(c)) ?? '';

// Corrige ANO e MÊS da data de emissão usando a chave de acesso (dígitos 2-6 = AAMM da emissão) —
// fonte determinística. Em cupom térmico/escaneado o modelo erra o ano (ex: lê 2023 no lugar de
// 2026 por "6" parecer "3"); a chave não erra. O DIA não está na chave, então é mantido da leitura
// (default '01' se ausente). Só atua com chave válida (DV mod-11 confere) e AAMM plausível.
export function corrigirDataPorChave(dataLLM: string, chave: string): string {
  if (!chaveNFeValida(chave)) return dataLLM;
  const aa = chave.slice(2, 4), mm = chave.slice(4, 6);
  const ano = 2000 + parseInt(aa, 10);
  const mes = parseInt(mm, 10);
  if (mes < 1 || mes > 12 || ano < 2006 || ano > 2099) return dataLLM;  // AAMM implausível → não mexe
  const dia = /^\d{4}-\d{2}-(\d{2})$/.exec(dataLLM)?.[1] ?? '01';        // mantém o dia lido (ou 01)
  return `${ano}-${mm}-${dia}`;
}
