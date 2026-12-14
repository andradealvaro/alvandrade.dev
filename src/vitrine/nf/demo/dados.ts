import type { NotaFiscal, Permissoes } from '@/vitrine/nf/types';

// Vitrine do Solidum NF: tudo aqui é inventado. Nenhum fornecedor, obra ou pessoa real.
// Os CNPJs são montados com o dígito verificador ERRADO de propósito (cnpjFalso), então não
// podem pertencer a nenhuma empresa. As datas são relativas a hoje, para os prazos fazerem sentido.

function digitosCnpj(base12: string): string {
  const calc = (s: string, pesos: number[]) => {
    const soma = s.split('').reduce((t, d, i) => t + Number(d) * pesos[i], 0);
    const r = soma % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const d1 = calc(base12, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(base12 + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return `${d1}${d2}`;
}

/** CNPJ com o primeiro dígito verificador trocado: nunca é válido. */
export function cnpjFalso(raiz8: string): string {
  const base = `${raiz8}0001`;
  const certo = digitosCnpj(base);
  const errado = `${(Number(certo[0]) + 1) % 10}${certo[1]}`;
  return base + errado;
}

const DIA = 86_400_000;
function diaRelativo(dias: number): string {
  const d = new Date(Date.now() + dias * DIA);
  return d.toISOString().slice(0, 10);
}
function instanteRelativo(dias: number, hora = 10): string {
  const d = new Date(Date.now() + dias * DIA);
  d.setUTCHours(hora + 3, 12, 0, 0);
  return d.toISOString();
}

export const OBRA_DEMO = {
  nome: 'Residencial Exemplo',
  subtitulo: 'Obra de demonstração, dados fictícios',
};

export const DESTINATARIO_DEMO = {
  nome: 'Construtora Exemplo Ltda',
  cnpj: cnpjFalso('11222333'),
  logradouro: 'Rua da Demonstração',
  numero: '100',
  bairro: 'Centro',
  cep: '25600000',
  municipio: 'Cidade Exemplo',
  uf: 'RJ',
};

interface ItemDemo { descricao: string; ncm: string; unidade: string; quantidade: number; unitario: number }

interface NotaDemo {
  id: string;
  numero: string;
  fornecedor: string;
  raizCnpj: string;
  cidade: string;
  emissao: number;
  vencimento: number | null;
  tipo: 'material' | 'servico';
  itens: ItemDemo[];
  obra: 'pendente' | 'realizado';
  escritorio: 'pendente' | 'realizado';
  responsavel: NotaFiscal['responsavel_escritorio'];
  alerta?: string;
  revisao?: string;
  comentarios?: number;
  recebido?: boolean;
  cancelada?: boolean;
}

const NOTAS: NotaDemo[] = [
  {
    id: 'demo-1', numero: '48213', fornecedor: 'Cimento Exemplo Indústria Ltda', raizCnpj: '20481733', cidade: 'Vale Exemplo',
    emissao: -6, vencimento: 3, tipo: 'material', obra: 'pendente', escritorio: 'pendente', responsavel: 'suprimentos',
    itens: [
      { descricao: 'CIMENTO CP II-E-32 SACO 50KG', ncm: '25232910', unidade: 'SC', quantidade: 320, unitario: 38.9 },
      { descricao: 'ARGAMASSA AC-II SACO 20KG', ncm: '32149000', unidade: 'SC', quantidade: 180, unitario: 21.5 },
    ],
  },
  {
    id: 'demo-2', numero: '9075', fornecedor: 'Ferragens Modelo Comércio Ltda', raizCnpj: '31579246', cidade: 'Porto Fictício',
    emissao: -12, vencimento: -2, tipo: 'material', obra: 'pendente', escritorio: 'pendente', responsavel: 'suprimentos',
    alerta: 'Quantidade de vergalhão diferente do pedido de compra. Conferir com o almoxarifado antes de aprovar.',
    itens: [
      { descricao: 'VERGALHAO CA-50 10,0MM BARRA 12M', ncm: '72142000', unidade: 'BR', quantidade: 140, unitario: 38.71 },
      { descricao: 'ARAME RECOZIDO 18 BWG ROLO 1KG', ncm: '72171090', unidade: 'RL', quantidade: 60, unitario: 18.6 },
      { descricao: 'PREGO 18X27 COM CABECA CX 1KG', ncm: '73170090', unidade: 'CX', quantidade: 40, unitario: 15.4 },
    ],
  },
  {
    id: 'demo-3', numero: '2210', fornecedor: 'Madeireira Amostra Ltda', raizCnpj: '42865019', cidade: 'Serra Modelo',
    emissao: -4, vencimento: 11, tipo: 'material', obra: 'pendente', escritorio: 'pendente', responsavel: 'suprimentos', comentarios: 2,
    itens: [
      { descricao: 'COMPENSADO PLASTIFICADO 18MM 2,20X1,10', ncm: '44123100', unidade: 'PC', quantidade: 90, unitario: 112.5 },
      { descricao: 'PONTALETE PINUS 3X3 3M', ncm: '44071100', unidade: 'PC', quantidade: 200, unitario: 9.6 },
    ],
  },
  {
    id: 'demo-4', numero: '615', fornecedor: 'Locadora Demo de Equipamentos Ltda', raizCnpj: '53190478', cidade: 'Vale Exemplo',
    emissao: -9, vencimento: 6, tipo: 'material', obra: 'realizado', escritorio: 'pendente', responsavel: 'contratos',
    itens: [
      { descricao: 'BETONEIRA 400L (LOCACAO MENSAL)', ncm: '84743100', unidade: 'UN', quantidade: 2, unitario: 690 },
      { descricao: 'ANDAIME TUBULAR 1,00X1,50 (LOCACAO MENSAL)', ncm: '73084000', unidade: 'PC', quantidade: 120, unitario: 23.5 },
    ],
  },
  {
    id: 'demo-5', numero: '30188', fornecedor: 'Elétrica Fictícia Materiais Ltda', raizCnpj: '64027351', cidade: 'Porto Fictício',
    emissao: -3, vencimento: 18, tipo: 'material', obra: 'pendente', escritorio: 'pendente', responsavel: 'suprimentos',
    revisao: 'CNPJ do fornecedor não identificado com segurança na leitura do documento.',
    itens: [
      { descricao: 'CABO FLEXIVEL 2,5MM 750V ROLO 100M', ncm: '85444900', unidade: 'RL', quantidade: 12, unitario: 189.9 },
      { descricao: 'ELETRODUTO CORRUGADO 3/4 ROLO 50M', ncm: '39173900', unidade: 'RL', quantidade: 15, unitario: 47.3 },
    ],
  },
  {
    id: 'demo-6', numero: '7741', fornecedor: 'Tintas Protótipo Ltda', raizCnpj: '75318264', cidade: 'Serra Modelo',
    emissao: -7, vencimento: 1, tipo: 'material', obra: 'realizado', escritorio: 'pendente', responsavel: 'suprimentos', recebido: true,
    itens: [
      { descricao: 'TINTA ACRILICA FOSCA BRANCA 18L', ncm: '32091010', unidade: 'GL', quantidade: 8, unitario: 185.11 },
    ],
  },
  {
    id: 'demo-7', numero: '1290', fornecedor: 'Hidráulica Ensaio Comércio Ltda', raizCnpj: '86204937', cidade: 'Vale Exemplo',
    emissao: -21, vencimento: -5, tipo: 'material', obra: 'realizado', escritorio: 'realizado', responsavel: 'suprimentos', recebido: true,
    itens: [
      { descricao: 'TUBO PVC SOLDAVEL 25MM BARRA 6M', ncm: '39172300', unidade: 'BR', quantidade: 80, unitario: 22.4 },
      { descricao: 'JOELHO PVC SOLDAVEL 90 25MM', ncm: '39174090', unidade: 'UN', quantidade: 150, unitario: 1.35 },
    ],
  },
  {
    id: 'demo-8', numero: '508', fornecedor: 'Vidraçaria Simulada Ltda', raizCnpj: '97461028', cidade: 'Porto Fictício',
    emissao: -26, vencimento: null, tipo: 'material', obra: 'realizado', escritorio: 'realizado', responsavel: 'suprimentos',
    itens: [
      { descricao: 'VIDRO TEMPERADO 8MM INCOLOR (M2)', ncm: '70071900', unidade: 'M2', quantidade: 14, unitario: 248 },
    ],
  },
  {
    id: 'demo-9', numero: '3346', fornecedor: 'Pedreira Hipotética Ltda', raizCnpj: '18937462', cidade: 'Serra Modelo',
    emissao: -15, vencimento: 4, tipo: 'material', obra: 'pendente', escritorio: 'pendente', responsavel: 'suprimentos', cancelada: true,
    itens: [
      { descricao: 'BRITA 1 (M3)', ncm: '25171000', unidade: 'M3', quantidade: 30, unitario: 112 },
    ],
  },
];

const EQUIPE = { nome: 'Equipe de demonstração' };

function totalItens(itens: ItemDemo[]): number {
  return Math.round(itens.reduce((t, i) => t + i.quantidade * i.unitario, 0) * 100) / 100;
}

export function notasDemo(): NotaFiscal[] {
  return NOTAS.map((n): NotaFiscal => {
    const valor = totalItens(n.itens);
    const emitida = diaRelativo(n.emissao);
    const nome = `${n.numero}_${n.fornecedor.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]+/g, '_')}.xml`;
    return {
      id: n.id,
      obra_id: 'obra-demo',
      numero_nf: n.numero,
      razao_social: n.fornecedor,
      cnpj: cnpjFalso(n.raizCnpj),
      data_emissao: emitida,
      data_vencimento: n.vencimento === null ? null : diaRelativo(n.vencimento),
      vencimento_inserido_manualmente: false,
      valor_bruto: valor,
      valor_liquido: valor,
      tipo_documento: n.tipo,
      nome_arquivo_original: nome,
      nome_arquivo_renomeado: nome,
      storage_path: null,
      status_extracao: n.revisao ? 'revisao_necessaria' : 'sucesso',
      motivo_revisao: n.revisao ?? null,
      status_proc_obra: n.obra,
      status_proc_escritorio: n.escritorio,
      status_medicao: 'pendente',
      status_proc_engenharia: 'pendente',
      responsavel_escritorio: n.responsavel,
      resp_escritorio_definido_por: null,
      resp_escritorio_definido_em: null,
      resp_proc_obra: n.obra === 'realizado' ? 'equipe-demo' : null,
      data_proc_obra: n.obra === 'realizado' ? instanteRelativo(n.emissao + 2) : null,
      resp_obra_profile: n.obra === 'realizado' ? EQUIPE : undefined,
      como_nota_foi_enviada: n.obra === 'realizado' ? 'CNO e endereço da obra' : null,
      resp_proc_escritorio: n.escritorio === 'realizado' ? 'equipe-demo' : null,
      data_proc_escritorio: n.escritorio === 'realizado' ? instanteRelativo(n.emissao + 4) : null,
      resp_escritorio_profile: n.escritorio === 'realizado' ? EQUIPE : undefined,
      resp_medicao: null,
      data_medicao: null,
      resp_proc_engenharia: null,
      data_proc_engenharia: null,
      uploaded_by: null,
      created_at: instanteRelativo(n.emissao + 1, 9),
      alerta_mensagem: n.alerta ?? null,
      alerta_ativo: !!n.alerta,
      anexo_complementar_path: null,
      anexo_complementar_nome: null,
      anexo_complementar_por: null,
      anexo_complementar_em: null,
      arquivo_final_path: null,
      status_pagamento: 'pendente',
      deleted_at: null,
      deleted_by: null,
      cancelada: !!n.cancelada,
      cancelada_em: n.cancelada ? instanteRelativo(n.emissao + 3) : null,
      cancelada_por: null,
      recebimento_em: n.recebido ? instanteRelativo(n.emissao + 1, 14) : null,
      dispensada: false,
      dispensada_em: null,
      dispensada_por: null,
      cfop: '5102',
      qive_auto_registrada: false,
      observacoes: [{ count: n.comentarios ?? 0 }],
    } as NotaFiscal;
  });
}

/** Quem "está usando" a vitrine: pode aprovar a etapa da obra e a do escritório (para o deslize funcionar de ponta a ponta). */
export const PERMISSOES_DEMO = {
  is_admin: false,
  pode_alterar_status_obra: true,
  pode_processar_suprimentos: true,
  pode_processar_contratos: true,
  pode_editar_campos_nf: true,
} as unknown as Permissoes;

// ------------------------------------------------------------------------------------------------
// XML de NF-e fictício, no formato que o leitor do sistema (parseNotaCompletaNfe) entende.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dec = (n: number, casas = 2) => n.toFixed(casas);

function chaveFalsa(n: NotaDemo, cnpj: string): string {
  const emissao = diaRelativo(n.emissao);
  const aamm = emissao.slice(2, 4) + emissao.slice(5, 7);
  const numero = n.numero.padStart(9, '0');
  const cnf = (Number(n.raizCnpj) % 99_999_999).toString().padStart(8, '0');
  // 43 dígitos + um dígito final qualquer (não é o verificador de verdade).
  return `33${aamm}${cnpj}55001${numero}1${cnf}0`;
}

export function xmlDemo(id: string): string | null {
  const n = NOTAS.find(x => x.id === id);
  if (!n) return null;
  const cnpj = cnpjFalso(n.raizCnpj);
  const chave = chaveFalsa(n, cnpj);
  const total = totalItens(n.itens);
  const emissao = `${diaRelativo(n.emissao)}T09:30:00-03:00`;
  const icmsAliq = 12;
  const dets = n.itens.map((it, i) => {
    const vProd = Math.round(it.quantidade * it.unitario * 100) / 100;
    const vIcms = Math.round(vProd * icmsAliq) / 100;
    return `<det nItem="${i + 1}"><prod><cProd>${1000 + i * 7}</cProd><xProd>${esc(it.descricao)}</xProd><NCM>${it.ncm}</NCM><CFOP>5102</CFOP><uCom>${it.unidade}</uCom><qCom>${dec(it.quantidade, 4)}</qCom><vUnCom>${dec(it.unitario, 4)}</vUnCom><vProd>${dec(vProd)}</vProd></prod><imposto><ICMS><ICMS00><orig>0</orig><CST>00</CST><vBC>${dec(vProd)}</vBC><pICMS>${dec(icmsAliq)}</pICMS><vICMS>${dec(vIcms)}</vICMS></ICMS00></ICMS></imposto></det>`;
  }).join('');
  const vIcmsTotal = Math.round(total * icmsAliq) / 100;
  const venc = n.vencimento === null ? '' : `<cobr><fat><nFat>${n.numero}</nFat><vOrig>${dec(total)}</vOrig><vLiq>${dec(total)}</vLiq></fat><dup><nDup>001</nDup><dVenc>${diaRelativo(n.vencimento)}</dVenc><vDup>${dec(total)}</vDup></dup></cobr>`;
  const d = DESTINATARIO_DEMO;
  return `<?xml version="1.0" encoding="UTF-8"?><nfeProc versao="4.00"><NFe><infNFe Id="NFe${chave}" versao="4.00">`
    + `<ide><cUF>33</cUF><natOp>VENDA DE MERCADORIA</natOp><mod>55</mod><serie>1</serie><nNF>${n.numero}</nNF><dhEmi>${emissao}</dhEmi><dhSaiEnt>${emissao}</dhSaiEnt><tpNF>1</tpNF></ide>`
    + `<emit><CNPJ>${cnpj}</CNPJ><xNome>${esc(n.fornecedor)}</xNome><enderEmit><xLgr>Avenida Exemplo</xLgr><nro>${200 + Number(n.numero) % 700}</nro><xBairro>Distrito Industrial</xBairro><xMun>${esc(n.cidade)}</xMun><UF>RJ</UF><CEP>25000000</CEP></enderEmit><IE>ISENTO</IE></emit>`
    + `<dest><CNPJ>${d.cnpj}</CNPJ><xNome>${esc(d.nome)}</xNome><enderDest><xLgr>${esc(d.logradouro)}</xLgr><nro>${d.numero}</nro><xBairro>${esc(d.bairro)}</xBairro><xMun>${esc(d.municipio)}</xMun><UF>${d.uf}</UF><CEP>${d.cep}</CEP></enderDest><IE>ISENTO</IE></dest>`
    + dets
    + `<total><ICMSTot><vBC>${dec(total)}</vBC><vICMS>${dec(vIcmsTotal)}</vICMS><vBCST>0.00</vBCST><vST>0.00</vST><vProd>${dec(total)}</vProd><vFrete>0.00</vFrete><vSeg>0.00</vSeg><vDesc>0.00</vDesc><vII>0.00</vII><vIPI>0.00</vIPI><vPIS>0.00</vPIS><vCOFINS>0.00</vCOFINS><vOutro>0.00</vOutro><vNF>${dec(total)}</vNF></ICMSTot></total>`
    + `<transp><modFrete>0</modFrete><transporta><xNome>${esc(n.fornecedor)}</xNome><xMun>${esc(n.cidade)}</xMun><UF>RJ</UF></transporta><vol><qVol>${n.itens.length}</qVol><esp>VOLUMES</esp></vol></transp>`
    + venc
    + `<infAdic><infCpl>DOCUMENTO FICTICIO PARA DEMONSTRACAO. SEM VALOR FISCAL. ENTREGA NA OBRA RESIDENCIAL EXEMPLO.</infCpl></infAdic>`
    + `</infNFe></NFe><protNFe><infProt><nProt>333000000${n.numero.padStart(6, '0')}</nProt><dhRecbto>${emissao}</dhRecbto></infProt></protNFe></nfeProc>`;
}

export const IDS_DEMO = NOTAS.map(n => n.id);
