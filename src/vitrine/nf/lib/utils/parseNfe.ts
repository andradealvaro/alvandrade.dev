import { formatCNPJ } from './formatacao';
import { decodificarEntidadesXml } from './entidadesXml';

// Extrai o texto entre duas tags (regex simples, sem parser XML completo — schema da NF-e é
// estável e conhecido). Compartilhado entre a fila da Qive (settings/qive) e a visualização de
// DANFE de uma NF já registrada (nf/danfe/[id]).
//
// Prefixo de namespace opcional (ex: <ns2:InfNfse>...</ns2:InfNfse>, comum em XML de NFS-e
// exportado por diferentes prefeituras/plataformas — Ginfes, ISS.net, Betha etc. — mesmo seguindo
// o schema ABRASF) — sem isso, uma NFS-e de um município diferente dos vistos até hoje simplesmente
// não bateria nenhuma tag e todo campo viraria "—"/vazio (degrada bem, mas silenciosamente).
// A abertura e o fechamento podem usar prefixos diferentes de forma inválida em XML de verdade,
// mas replicar exatamente o prefixo capturado na abertura evita casar prefixos diferentes por acaso.
function tagRegex(nome: string): string {
  return `<(?:\\w+:)?${nome}(?:\\s[^>]*)?>([^<]*)</(?:\\w+:)?${nome}>`;
}
function blocoRegex(tag: string): string {
  return `<(?:\\w+:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:\\w+:)?${tag}>`;
}

export function tagXml(xml: string, nome: string): string | null {
  const m = xml.match(new RegExp(tagRegex(nome)));
  return m ? m[1] : null;
}

// Como tagXml, mas decodifica entidades XML (&amp; &#xA; ...). Só pra campos FOLHA de texto livre.
export function tagTexto(xml: string, nome: string): string | null {
  const v = tagXml(xml, nome);
  return v === null ? null : decodificarEntidadesXml(v);
}

export function enderecoXml(bloco: string, tagEndereco: string) {
  const m = bloco.match(new RegExp(blocoRegex(tagEndereco)));
  const ender = m ? m[1] : '';
  return { cep: (tagXml(ender, 'CEP') || '').replace(/\D/g, ''), uf: tagXml(ender, 'UF') ?? '', cidade: tagTexto(ender, 'xMun') ?? '' };
}

// Extrai o bloco interno de uma tag (emit/dest/det/ICMSTot/ide/infProt/infAdic/fat/transp) —
// mesma abordagem simples de tagXml/enderecoXml.
export function blocoXml(xml: string, tag: string): string {
  const m = xml.match(new RegExp(blocoRegex(tag)));
  return m ? m[1] : '';
}

// Valores numéricos da NF-e vêm com ponto decimal (formato XML/schema) — mantém assim aqui;
// quem exibe formata com moedaOuTraco(...). Tag ausente ou vazia vira null e aparece como "—" (nunca R$ 0,00:
// ausente não é zero, e a nota vai para o financeiro e a direção). Zero informado no XML continua R$ 0,00.
function moeda(v: string | null): string | null {
  return v && v.trim() !== '' ? v.trim() : null;
}

export interface ParteNfe {
  nome: string;
  cnpjCpf: string;
  ie: string;
  logradouro: string;
  bairro: string;
  cep: string;
  municipio: string;
  uf: string;
  fone: string;
}

export interface ItemNfe {
  codigo: string;
  descricao: string;
  ncm: string;
  cst: string;
  cfop: string;
  unidade: string;
  quantidade: string | null;
  valorUnitario: string | null;
  valorTotal: string | null;
  valorDesconto: string | null;
  baseCalculoIcms: string | null;
  valorIcms: string | null;
  valorIpi: string | null;
  aliquotaIcms: string;
  aliquotaIpi: string;
}

export interface NotaCompletaNfe {
  numero: string;
  serie: string;
  folha: string;
  tipoOperacao: '0' | '1' | string;
  naturezaOperacao: string;
  chaveAcesso: string;
  protocolo: string;
  dataAutorizacao: string;
  dataEmissao: string;
  dataSaidaEntrada: string;
  horaSaidaEntrada: string;
  informacoesComplementares: string;
  fatura: { numero: string; vencimento: string; valor: string } | null;
  emitente: ParteNfe;
  destinatario: ParteNfe;
  transportadora: { nome: string; frete: string; placa: string; ufVeiculo: string; municipio: string; uf: string } | null;
  volumes: { quantidade: string; especie: string; marca: string; numeracao: string; pesoBruto: string; pesoLiquido: string } | null;
  itens: ItemNfe[];
  totais: {
    baseCalculoIcms: string | null; valorIcms: string | null; baseCalculoIcmsSt: string | null; valorIcmsSt: string | null;
    valorImportacao: string | null; valorIcmsUfRemetente: string | null; valorFcpUfDestino: string | null; valorPis: string | null;
    produtos: string | null; frete: string | null; seguro: string | null; desconto: string | null; outrasDespesas: string | null;
    valorIpi: string | null; valorIcmsUfDestino: string | null; valorTotalTributos: string | null; valorCofins: string | null; total: string | null;
  };
}

const FRETE_LABELS: Record<string, string> = {
  '0': '0-Emitente', '1': '1-Destinatário', '2': '2-Terceiros', '3': '3-Próprio (remetente)', '4': '4-Próprio (destinatário)', '9': '9-Sem Transporte',
};

function enderecoBloco(bloco: string, tagEndereco: string) {
  const end = blocoXml(bloco, tagEndereco);
  return {
    logradouro: [tagTexto(end, 'xLgr'), tagXml(end, 'nro')].filter(Boolean).join(', ') || '—',
    bairro: tagTexto(end, 'xBairro') || '—',
    cep: tagXml(end, 'CEP') ? tagXml(end, 'CEP')!.replace(/(\d{5})(\d{3})/, '$1-$2') : '—',
    municipio: tagTexto(end, 'xMun') || '—',
    uf: tagXml(end, 'UF') || '—',
  };
}

function parteNfe(xml: string, tagParte: string, tagEndereco: string): ParteNfe {
  const bloco = blocoXml(xml, tagParte);
  const end = enderecoBloco(bloco, tagEndereco);
  return {
    nome: tagTexto(bloco, 'xNome') || '—',
    cnpjCpf: tagXml(bloco, 'CNPJ') ? formatCNPJ(tagXml(bloco, 'CNPJ')!) : (tagXml(bloco, 'CPF') || '—'),
    ie: tagXml(bloco, 'IE') || '',
    fone: tagXml(bloco, 'fone') || '',
    ...end,
  };
}

// Só NF-e tem essa estrutura (det/ICMSTot/ide) — NFS-e (ABRASF) usa outro schema.
export function parseNotaCompletaNfe(xml: string, chaveAcessoFallback?: string): NotaCompletaNfe {
  const dets = xml.match(/<det\b[^>]*>[\s\S]*?<\/det>/g) ?? [];
  const itens: ItemNfe[] = dets.map(det => {
    const prod = blocoXml(det, 'prod');
    const imposto = blocoXml(det, 'imposto');
    const icms = blocoXml(imposto, 'ICMS');
    // O grupo ICMS vem dentro de uma tag filha variável (ICMS00, ICMS20, ICMSSN102, etc.) — pega
    // o primeiro bloco de tag dentro de <ICMS> em vez de tentar prever todas as variações.
    const icmsDetM = icms.match(/<(ICMS\w*)>([\s\S]*?)<\/\1>/);
    const icmsDet = icmsDetM ? icmsDetM[2] : '';
    const ipi = blocoXml(blocoXml(imposto, 'IPI'), 'IPITrib');
    return {
      codigo: tagXml(prod, 'cProd') || '',
      descricao: tagTexto(prod, 'xProd') || '—',
      ncm: tagXml(prod, 'NCM') || '',
      cst: tagXml(icmsDet, 'CST') || tagXml(icmsDet, 'CSOSN') || '',
      cfop: tagXml(prod, 'CFOP') || '',
      unidade: tagXml(prod, 'uCom') || '',
      quantidade: moeda(tagXml(prod, 'qCom')),
      valorUnitario: moeda(tagXml(prod, 'vUnCom')),
      valorTotal: moeda(tagXml(prod, 'vProd')),
      valorDesconto: moeda(tagXml(prod, 'vDesc')),
      baseCalculoIcms: moeda(tagXml(icmsDet, 'vBC')),
      valorIcms: moeda(tagXml(icmsDet, 'vICMS')),
      valorIpi: moeda(tagXml(ipi, 'vIPI')),
      aliquotaIcms: tagXml(icmsDet, 'pICMS') || '',
      aliquotaIpi: tagXml(ipi, 'pIPI') || '',
    };
  });
  const icmsTot = blocoXml(xml, 'ICMSTot');
  const ide = blocoXml(xml, 'ide');
  const infProt = blocoXml(xml, 'infProt');
  const infAdic = blocoXml(xml, 'infAdic');
  const fat = blocoXml(xml, 'fat');
  const transp = blocoXml(xml, 'transp');
  const transporta = blocoXml(transp, 'transporta');
  const veicTransp = blocoXml(transp, 'veicTransp');
  const vol = blocoXml(transp, 'vol');
  const chaveMatch = xml.match(/Id="NFe(\d{44})"/) || xml.match(/(\d{44})/);

  const modFrete = tagXml(transp, 'modFrete');
  const temTransportadora = !!(transporta || veicTransp || (modFrete && modFrete !== '9'));

  return {
    numero: tagXml(ide, 'nNF') || '—',
    serie: tagXml(ide, 'serie') || '—',
    folha: '1/1',
    tipoOperacao: tagXml(ide, 'tpNF') || '1',
    naturezaOperacao: tagTexto(ide, 'natOp') || '—',
    chaveAcesso: chaveMatch?.[1] || chaveAcessoFallback || '',
    protocolo: tagXml(infProt, 'nProt') || '',
    dataAutorizacao: tagXml(infProt, 'dhRecbto') || '',
    dataEmissao: tagXml(ide, 'dhEmi') || tagXml(ide, 'dEmi') || '',
    dataSaidaEntrada: tagXml(ide, 'dhSaiEnt') || '',
    horaSaidaEntrada: tagXml(ide, 'dhSaiEnt') || '',
    informacoesComplementares: tagTexto(infAdic, 'infCpl') || '',
    fatura: fat ? {
      numero: tagXml(fat, 'nFat') || '—',
      vencimento: tagXml(fat, 'dVenc') || '',
      valor: tagXml(fat, 'vLiq') || '',
    } : null,
    emitente: parteNfe(xml, 'emit', 'enderEmit'),
    destinatario: parteNfe(xml, 'dest', 'enderDest'),
    transportadora: temTransportadora ? {
      nome: tagTexto(transporta, 'xNome') || '',
      frete: modFrete ? (FRETE_LABELS[modFrete] || modFrete) : '',
      placa: tagXml(veicTransp, 'placa') || '',
      ufVeiculo: tagXml(veicTransp, 'UF') || '',
      municipio: tagTexto(transporta, 'xMun') || '',
      uf: tagXml(transporta, 'UF') || '',
    } : null,
    volumes: vol ? {
      quantidade: tagXml(vol, 'qVol') || '',
      especie: tagTexto(vol, 'esp') || '',
      marca: tagTexto(vol, 'marca') || '',
      numeracao: tagXml(vol, 'nVol') || '',
      pesoBruto: tagXml(vol, 'pesoB') || '',
      pesoLiquido: tagXml(vol, 'pesoL') || '',
    } : null,
    itens,
    totais: {
      baseCalculoIcms: moeda(tagXml(icmsTot, 'vBC')),
      valorIcms: moeda(tagXml(icmsTot, 'vICMS')),
      baseCalculoIcmsSt: moeda(tagXml(icmsTot, 'vBCST')),
      valorIcmsSt: moeda(tagXml(icmsTot, 'vST')),
      valorImportacao: moeda(tagXml(icmsTot, 'vII')),
      valorIcmsUfRemetente: moeda(tagXml(icmsTot, 'vICMSUFRemet')),
      valorFcpUfDestino: moeda(tagXml(icmsTot, 'vFCPUFDest')),
      valorPis: moeda(tagXml(icmsTot, 'vPIS')),
      produtos: moeda(tagXml(icmsTot, 'vProd')),
      frete: moeda(tagXml(icmsTot, 'vFrete')),
      seguro: moeda(tagXml(icmsTot, 'vSeg')),
      desconto: moeda(tagXml(icmsTot, 'vDesc')),
      outrasDespesas: moeda(tagXml(icmsTot, 'vOutro')),
      valorIpi: moeda(tagXml(icmsTot, 'vIPI')),
      valorIcmsUfDestino: moeda(tagXml(icmsTot, 'vICMSUFDest')),
      valorTotalTributos: moeda(tagXml(icmsTot, 'vTotTrib')),
      valorCofins: moeda(tagXml(icmsTot, 'vCOFINS')),
      total: moeda(tagXml(icmsTot, 'vNF')),
    },
  };
}

// true se o texto parece ser um XML de NF-e (procNFe/NFe) — usado pra decidir se dá pra montar
// um DANFE a partir do arquivo original guardado, em vez de mostrar/baixar o XML cru.
export function pareceXmlNfe(texto: string): boolean {
  return /<(?:\w+:)?infNFe|<(?:\w+:)?NFe[\s>]/.test(texto);
}
