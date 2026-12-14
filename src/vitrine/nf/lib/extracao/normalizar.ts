// Regras determinísticas de normalização/correção da extração de NF (puras, sem rede nem I/O).
// Movidas de api/extract-nf/route.ts sem alterar a lógica, para poderem ser testadas com vitest.
import {
  chaveNFeValida, chaveDeNotaPlausivel, cnpjValido, boletoFebrabanValido, corrigirCnpjPorTexto, cnpjIgnorado, chaveNoTexto, preferirChaveDoCte, corrigirDataPorChave,
} from '@/vitrine/nf/lib/utils/chaveNfe';
import type { DadosExtraidos, ItemNF } from '@/vitrine/nf/types';
import { aplicarChaveNfse, chaveDaNfse } from './nfse';

const INVOICE_MARKERS = ['CNPJ', 'Nota Fiscal', 'NF-e', 'Valor Total', 'Chave de Acesso', 'Emitente'];

export function hasUsableInvoiceText(text: string): boolean {
  const lower = text.toLowerCase();
  const found = INVOICE_MARKERS.filter(m => lower.includes(m.toLowerCase()));
  return found.length >= 2;
}

// Texto é legível o bastante para servir de fonte auxiliar à visão? Muitos PDFs escaneados/imagem
// trazem uma camada de texto-LIXO (fonte embutida/encoding quebrado, ex: 39-59% de caracteres não
// imprimíveis). Medição (2026-05-27): esse lixo no prompt gasta ~500-800 tokens do TPM (30k) sem
// ajudar — e ainda adiciona ruído. Só passamos o textoAux à visão se ≥70% for texto comum.
export function textoLegivel(text: string): boolean {
  const t = text.trim();
  if (t.length < 20) return false;
  const uteis = (t.match(/[A-Za-zÀ-ú0-9 .,:;/()\-\n\r%R$]/g) ?? []).length;
  return uteis / t.length >= 0.7;
}

// Normaliza a razão social para um valor CANÔNICO e estável entre execuções: maiúsculas, sem acento
// (NFD), sem pontuação (. , / etc.), espaços colapsados. Resolve a variação cosmética que o modelo
// produz na leitura ("MAIS MOBI SERVIÇOS LTDA" vs "...SERVICOS LTDA", "S.A" vs "S A") — execuções
// iguais passam a gravar o mesmo texto, o que também ajuda busca e deduplicação. '' permanece ''.
export function normalizarRazao(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')   // remove acentos
    .toUpperCase()
    .replace(/[^A-Z0-9\s&-]/g, ' ')    // remove pontuação (mantém & e -), vira espaço
    .replace(/\s+/g, ' ')
    .trim();
}

export function emptyResult(): DadosExtraidos {
  return {
    numero_nf: '',
    chave_de_acesso_nf: '',
    razao_social: '',
    cnpj: '',
    data_emissao: '',
    data_vencimento: '',
    valor_bruto: '',
    valor_liquido: '',
    itens: [],
    status_extracao: 'revisao_necessaria',
    motivo_revisao: 'Não foi possível processar o arquivo automaticamente. Preencha os campos manualmente.',
  };
}

// parseValor descarta o sinal (correto pra valor_bruto/líquido, que nunca são negativos aqui) — mas
// item de desconto/ajuste na lista de itens PODE ser negativo legitimamente. Reaplica o sinal por
// fora em vez de mexer no parseValor compartilhado (evita alterar o comportamento de bruto/líquido).
export function parseValorComSinal(raw: unknown): number {
  const negativo = /^\s*-/.test(String(raw ?? ''));
  const v = parseValor(raw);
  return isNaN(v) ? NaN : (negativo ? -Math.abs(v) : v);
}

export function normalizeItems(raw: unknown): ItemNF[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (!item || typeof item !== 'object') return null;
    const i = item as Record<string, unknown>;
    // parseValor (não parseFloat cru) — decimal BR tipo "1,5" ou "20,90" senão truncava pro inteiro
    // antes da vírgula, corrompendo a conferência de itens contra o valor total.
    return {
      descricao: String(i.descricao ?? '').trim(),
      quantidade: parseValorComSinal(i.quantidade) || 0,
      valor_unitario: parseValorComSinal(i.valor_unitario) || 0,
    };
  }).filter((i): i is ItemNF => i !== null && i.descricao.length > 0);
}

// Razão social do EMITENTE pelo canhoto padronizado da DANFE: "RECEBEMOS DE <EMITENTE> OS PRODUTOS...".
// Campo fixo da NF-e — fonte determinística e confiável do emitente, imune à confusão com a
// TRANSPORTADORA (que o modelo às vezes retorna por estar rotulada "Emitente" no quadro de frete).
// Retorna '' se o padrão não existir (não é DANFE, ou texto sem o canhoto).
export function emitenteDoCanhoto(texto: string): string {
  const m = texto.match(/RECEBEMOS\s+DE\s+(.+?)\s+(?:OS\s+PRODUTOS|OS\s+SERVI|REFERENTE|A\s+NOTA\s+FISCAL|CONSTANTES)/i);
  return m ? normalizarRazao(m[1]) : '';
}

// Aplica correções determinísticas do texto sobre o resultado do LLM (caminho PDF com texto)
export function corrigirComTexto(d: DadosExtraidos, texto: string, opcoes: { textoDeOcr?: boolean } = {}): DadosExtraidos {
  const cnpjCorr = corrigirCnpjPorTexto(d.cnpj, texto);
  // !boletoFebrabanValido: d.chave_de_acesso_nf pode ter sido salva por normalizeResult só por ter
  // 44 dígitos (visível pro usuário revisar), sem garantir que não é boleto-ambígua — reavalia aqui
  // antes de confiar nela como ponto de partida, senão a mesma chave ambígua rejeitada lá voltava a
  // ser usada aqui pra sobrescrever CNPJ/número corretos (achado real 2026-09-08).
  const chaveDaEntrada = d.chave_de_acesso_nf && chaveDeNotaPlausivel(d.chave_de_acesso_nf) && !boletoFebrabanValido(d.chave_de_acesso_nf)
    ? d.chave_de_acesso_nf : '';
  // preferirChaveDoCte: num DACTE a chave lida pode ser a de uma NF-e transportada (Documentos originários), não a do CT-e.
  const chaveCorr = preferirChaveDoCte(chaveDaEntrada || chaveNoTexto(texto), texto);
  const chaveCorrValida = chaveDeNotaPlausivel(chaveCorr);
  // Chave é fonte determinística (mesma lógica de normalizeResult): se válida, deriva CNPJ e número
  // dela, sobrepondo a leitura do modelo — cobre o caso em que a chave só foi recuperada AQUI (do
  // texto) e o número/CNPJ que o LLM leu está errado (ex: modelo leu 128, a chave correta diz 123).
  const cnpjFinal = chaveCorrValida ? chaveCorr.slice(6, 20) : cnpjCorr;
  const numeroFinal = chaveCorrValida ? chaveCorr.slice(25, 34).replace(/^0+(?=\d)/, '') : d.numero_nf;
  const cnpjOk = cnpjFinal.length === 14 && cnpjValido(cnpjFinal);
  const dataCorr = chaveCorr ? corrigirDataPorChave(d.data_emissao, chaveCorr) : d.data_emissao;
  // Razão do EMITENTE pelo canhoto "RECEBEMOS DE" da DANFE (determinístico) — corrige quando o modelo
  // retornou a TRANSPORTADORA no lugar do emitente (ex: razão KM CARGO com CNPJ da LG). Só sobrepõe
  // se o canhoto existir e divergir do que o modelo leu.
  const razaoCanhoto = emitenteDoCanhoto(texto);
  const razaoCorr = razaoCanhoto || d.razao_social;
  // chaveCorr || d.chave_de_acesso_nf: se não achamos substituta confiável (chaveCorr vazia), preserva
  // o que já estava salvo (mesmo inválida/ambígua) em vez de apagar — o campo existe pro usuário
  // comparar com o documento na revisão manual, não só pra guardar chave 100% confiável.
  const out: DadosExtraidos = { ...d, cnpj: cnpjFinal, numero_nf: numeroFinal, chave_de_acesso_nf: chaveCorr || d.chave_de_acesso_nf, data_emissao: dataCorr, razao_social: razaoCorr };
  // Se a única pendência era o CNPJ e agora está válido, libera o status — mas só se a chave ORIGINAL
  // não era um 44-dígitos com DV inválido OU boleto-ambígua (ver branches correspondentes em
  // normalizeResult). Checar chaveCorr (não a original) deixava passar: chave original problemática +
  // nenhuma chave confiável achada no texto → chaveCorr fica '' → liberava o status e apagava o
  // motivo_revisao legítimo.
  const chaveOriginalInvalida = d.chave_de_acesso_nf.length === 44
    && (!chaveNFeValida(d.chave_de_acesso_nf) || boletoFebrabanValido(d.chave_de_acesso_nf));
  if (out.status_extracao !== 'sucesso' && out.numero_nf && cnpjOk && (!chaveOriginalInvalida || chaveCorrValida)) {
    out.status_extracao = 'sucesso';
    out.motivo_revisao = '';
  } else if (out.status_extracao === 'sucesso' && !cnpjOk) {
    // Rede de segurança: `d` já podia estar 'sucesso' ANTES desta função rodar; a substituição de
    // cnpj/numero_nf pela chave (linhas acima) pode, em tese, deixar o CNPJ inválido (o DV da chave
    // de 44 díg. não garante o DV do CNPJ embutido nela — mesma nuance corrigida no caminho de imagem
    // em lerChaveDeImagem). Sem isso, um 'sucesso' anterior legítimo ficaria com CNPJ corrompido e
    // sem sinalização.
    out.status_extracao = 'revisao_necessaria';
    out.motivo_revisao = 'CNPJ ficou inválido após correção pela chave de acesso encontrada no texto — confira manualmente.';
  }
  // Nota de serviço: a chave de 50 dígitos no texto NATIVO do PDF dá número, CNPJ e mês (ver nfse.ts). Com texto de OCR, não.
  const nfse = opcoes.textoDeOcr || chaveCorrValida ? null : chaveDaNfse([texto]);
  return nfse ? aplicarChaveNfse(out, nfse) : out;
}

// Converte valor monetário em número, tolerando o que a Vision/LLM pode devolver:
// "720,41", "1.720,41" (milhar BR), "R$ 1.720,41", "1,720.41" (milhar US) ou "720.41".
// Retorna NaN se não houver número. (O caminho de texto já fazia isso; a Vision não fazia.)
// Sempre retorna valor ABSOLUTO (>= 0) ou NaN — contrato original: valor_bruto/valor_liquido nunca
// são negativos aqui (o "-" de uma string sempre foi removido pelo replace(/[^\d.,]/g,'') abaixo).
// Quem precisa do sinal (itens: desconto/ajuste) usa parseValorComSinal, que reaplica por fora.
export function parseValor(raw: unknown): number {
  // Número JS já pronto (inclui os que o JS estringifica em notação científica, ex: 1e-7).
  // Achado real 2026-09-08: o replace(/[^\d.,]/g,'') abaixo apagava o "e"/"-" do expoente,
  // transformando "1e-7" em "17" (dígitos concatenados) em vez de 0.0000001.
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.abs(raw);
  const bruto = String(raw ?? '').trim();
  // Notação científica em string — cobre sinal opcional (+/-) e ambas as formas "1.5e-7"/".5e-7".
  const cientifico = bruto.match(/^[+-]?(\d+\.?\d*|\.\d+)[eE][+-]?\d+$/);
  if (cientifico) {
    const n = parseFloat(cientifico[0]);
    // Number.isFinite: "1e309" estoura pra Infinity — não é um valor monetário válido, cai pra NaN
    // (mesmo tratamento de "não achei número" que o resto da função já dá).
    return Number.isFinite(n) ? Math.abs(n) : NaN;
  }
  let s = bruto.replace(/[^\d.,]/g, ''); // tira "R$", espaços, "-", etc.
  if (!s) return NaN;
  const ultimaVirgula = s.lastIndexOf(',');
  const ultimoPonto = s.lastIndexOf('.');
  // O separador decimal é o que aparece por último; o outro é separador de milhar e é removido.
  if (ultimaVirgula > ultimoPonto) {
    s = s.replace(/\./g, '').replace(',', '.');   // decimal = vírgula (BR)
  } else if (ultimoPonto > ultimaVirgula) {
    s = s.replace(/,/g, '');                       // decimal = ponto (US)
  } else {
    s = s.replace(',', '.');                        // só um separador presente
  }
  return parseFloat(s);
}

const DIA_MS = 24 * 3600 * 1000;

/**
 * A data de emissão lida (sem chave de acesso para confirmá-la) parece ter o ANO errado? Achado em 2026-11-10 nas notas de PDF/foto:
 * 14 notas recentes saíram com dia e mês certos e ano de 2016 a 2023 (o ano escrito pequeno é o que o modelo mais erra). Uma data
 * mais de 2 anos antes de hoje, ou mais de 31 dias no futuro, não é gravada como "sucesso": vai para revisão com o motivo. O valor
 * lido continua preenchido para a pessoa só conferir. `hoje` existe para o teste fixar o relógio.
 */
export function emissaoComAnoSuspeito(dataEmissao: string, hoje: Date = new Date()): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dataEmissao);
  if (!m) return false;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (!Number.isFinite(t)) return false;
  const agora = Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate());
  return agora - t > 730 * DIA_MS || t - agora > 31 * DIA_MS;
}

export const MOTIVO_NUMERO_DA_IMAGEM = 'O número foi lido da imagem (sem código de barras/chave que o confirme) e pode conter dígito trocado — não foi preenchido para evitar erro. Confira o número no documento.';

export function normalizeResult(raw: Record<string, unknown>, origemVisual = false): DadosExtraidos {
  const chave = String(raw.chave_de_acesso_nf ?? '').replace(/\D/g, '');
  let cnpj = String(raw.cnpj ?? '').replace(/\D/g, '');
  let numeronf = String(raw.numero_nf ?? '').replace(/\D/g, '');

  // Fonte de verdade: se a chave de acesso é válida (DV mod-11 confere e UF, mês, modelo e CNPJ/CPF existem),
  // deriva CNPJ (díg. 7-20), nº NF (díg. 26-34) e ano/mês da data (díg. 3-6) dela — elimina erro
  // de OCR (1/7, 2/7, ano 2023↔2026, etc.)
  // !boletoFebrabanValido: o campo é o que o próprio modelo rotulou como "chave de acesso" (prompt já
  // instrui deixar vazio pra boleto/recibo), mas se ele mesmo assim confundir os dois, um 44-dígitos
  // que passa nos DOIS checksums não deve ser tratado como chave confiável (achado real 2026-09-08).
  const chaveValida = chaveDeNotaPlausivel(chave) && !boletoFebrabanValido(chave);
  // Suspeita (vai para revisão): 44 dígitos com DV errado ou ambíguos com boleto. Sequência com DV certo que não é
  // chave de nota (ex: pedaço da chave da NFS-e) só não é usada, sem penalizar uma leitura que veio certa do texto.
  const chaveSuspeita = chave.length === 44 && (!chaveNFeValida(chave) || boletoFebrabanValido(chave));
  let dataEmissao = String(raw.data_emissao ?? '');
  // nfDaChave: o número veio de fonte DETERMINÍSTICA (chave validada por DV) e é 100% confiável.
  // Caso contrário, o número foi LIDO visualmente pelo modelo — sujeito a troca de dígito (ex: boleto
  // cujo "Nosso Número" o modelo transpõe). Número lido visualmente NÃO é gravado (ver abaixo).
  let nfDaChave = false;
  if (chaveValida) {
    cnpj = chave.slice(6, 20);
    numeronf = chave.slice(25, 34).replace(/^0+(?=\d)/, '');
    dataEmissao = corrigirDataPorChave(dataEmissao, chave);
    nfDaChave = true;
  }

  // CNPJ do cliente (ex: Solidum) nunca é o emitente → descarta (texto recupera o correto; visão fica p/ revisão)
  if (cnpjIgnorado(cnpj)) cnpj = '';

  // CNPJ com 14 díg. mas DV mod-11 inválido = erro de leitura de dígito (ex: boleto JAÉ, "0001-04"
  // lido como "0004-04"). Sem chave para corrigir, NÃO grava o número errado — descarta o campo e
  // mantém a sinalização de revisão. Antes, o campo alternava entre o CNPJ válido e o inválido entre
  // execuções iguais. (Quando veio da chave, chaveValida já garantiu DV — não cai aqui.)
  const cnpjDvInvalido = cnpj.length === 14 && !cnpjValido(cnpj);
  if (cnpjDvInvalido) cnpj = '';

  // Número LIDO VISUALMENTE (modelo sobre a imagem) e NÃO derivado de chave/código de barras: pode
  // ter dígito trocado (ex: "Nosso Número" de boleto que o modelo transpõe). Um número plausível mas
  // errado é PIOR que vazio — o usuário aceitaria sem desconfiar. Então NÃO grava: esvazia e manda
  // p/ revisão manual. Número de chave (nfDaChave) e número de texto nativo do PDF (origemVisual=false)
  // são confiáveis e permanecem.
  const nfDescartadaVisual = origemVisual && !nfDaChave && !!numeronf;
  const numeroLidoImagem = nfDescartadaVisual ? numeronf : '';
  if (nfDescartadaVisual) numeronf = '';

  const valorBruto = parseValor(raw.valor_bruto);
  const valorLiquido = parseValor(raw.valor_liquido);

  const cnpjOk = cnpj.length === 14 && cnpjValido(cnpj);
  const hasData = numeronf || (cnpjOk && String(raw.razao_social ?? '').trim());

  // Determina status e o MOTIVO da revisão (mostrado ao usuário ao clicar em "Revisar")
  let status: DadosExtraidos['status_extracao'];
  let motivo = '';
  if (!hasData) {
    status = 'revisao_necessaria';
    motivo = 'Não foi possível extrair os dados automaticamente. Preencha os campos manualmente.';
  } else if (chaveSuspeita) {
    status = 'revisao_necessaria';
    motivo = 'A chave de acesso lida tem dígito verificador inválido — provável erro de leitura de dígitos parecidos (ex: 1/7, 2/7, 0/8). Confira a chave, o CNPJ e o número da NF.';
  } else if (cnpjDvInvalido && !chaveValida) {
    status = 'revisao_necessaria';
    motivo = 'O CNPJ lido tem dígito verificador inválido — descartado para não gravar dado errado. Confira os dígitos.';
  } else if (nfDescartadaVisual) {
    status = 'revisao_necessaria';
    motivo = MOTIVO_NUMERO_DA_IMAGEM;
  } else if (!numeronf) {
    status = 'revisao_necessaria';
    motivo = 'Número da NF não identificado — preencha manualmente.';
  } else if (!cnpjOk) {
    // CNPJ ausente/truncado (não cobre pelos branches acima, que só pegam 14 díg. com DV inválido)
    // não impedia "sucesso" antes — checado em produção (2026-09-08): só 0,42% das notas sucesso
    // tinham esse gap, então não deve inundar revisão. Mas quando acontece, o CNPJ ausente quebra
    // detecção de duplicidade e casamento com Qive silenciosamente.
    status = 'revisao_necessaria';
    motivo = 'CNPJ do emitente não identificado — preencha manualmente para permitir detecção de duplicidade.';
  } else if (!chaveValida && emissaoComAnoSuspeito(dataEmissao)) {
    status = 'revisao_necessaria';
    motivo = `A data de emissão lida (${dataEmissao.split('-').reverse().join('/')}) está muito distante de hoje — o ano pode ter sido lido errado. Confira a data no documento.`;
  } else {
    status = 'sucesso';
  }

  return {
    numero_nf: numeronf,
    // Mantém length===44 (não chaveValida) de propósito: mesmo uma chave com DV inválido ou
    // boleto-ambígua fica visível pro usuário comparar com o documento na revisão manual — só a
    // DERIVAÇÃO automática de cnpj/numero acima é que exige chaveValida. corrigirComTexto (abaixo)
    // reavalia a ambiguidade de novo antes de reusar este campo, não confia cegamente nele.
    chave_de_acesso_nf: chave.length === 44 ? chave : '',
    razao_social: normalizarRazao(String(raw.razao_social ?? '')),
    cnpj: cnpj.length === 14 ? cnpj : '',
    data_emissao: dataEmissao,
    data_vencimento: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.data_vencimento ?? '')) ? String(raw.data_vencimento) : '',
    valor_bruto: isNaN(valorBruto) ? '' : valorBruto.toFixed(2),
    valor_liquido: isNaN(valorLiquido) ? (isNaN(valorBruto) ? '' : valorBruto.toFixed(2)) : valorLiquido.toFixed(2),
    itens: normalizeItems(raw.itens),
    status_extracao: status,
    motivo_revisao: motivo,
    ...(numeroLidoImagem ? { numero_lido_imagem: numeroLidoImagem } : {}),
  };
}

// `origemVisual`: true quando o JSON veio do modelo lendo uma IMAGEM (gpt-4o visão) — nesse caso o
// numero_nf foi LIDO visualmente e pode ter dígito trocado, então não é gravado (cai em revisão),
// a menos que derive de chave/código de barras (determinístico). false = caminho de texto nativo.
export function parseGptJson(text: string, origemVisual = false): DadosExtraidos {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON in response');
    return normalizeResult(JSON.parse(match[0]), origemVisual);
  } catch (e) {
    console.error('[extract-nf] parseGptJson failed:', e, { text });
    return emptyResult();
  }
}

export function isValid(d: DadosExtraidos): boolean {
  return d.numero_nf.length >= 3 || (d.cnpj.length === 14 && d.razao_social.length > 0);
}

// Quantidade de campos preenchidos — usado para escolher o "melhor" resultado entre tentativas.
export function riqueza(d: DadosExtraidos): number {
  return [d.numero_nf, d.cnpj, d.razao_social, d.data_emissao, d.valor_bruto].filter(Boolean).length;
}
