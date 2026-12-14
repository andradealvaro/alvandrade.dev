'use client';
import type React from 'react';
import type { NotaCompletaNfe } from '@/vitrine/nf/lib/utils/parseNfe';
import { formatDate, formatDateTime } from '@/vitrine/nf/lib/utils/formatacao';
import { moedaOuTraco, numeroOuTraco } from '@/vitrine/nf/lib/utils/nfseFormatacao';
import { larguras128C } from '@/vitrine/nf/lib/utils/code128';

// Réplica box-a-box do DANFE (Documento Auxiliar da Nota Fiscal Eletrônica) — mesmos rótulos,
// mesma disposição de campos do documento oficial gerado pela Qive/Sefaz, pra quem revisa
// reconhecer de cara em vez de ler um XML cru ou uma versão "resumida" diferente do que já
// conhece. Puramente apresentacional — todo o parsing já aconteceu em parseNotaCompletaNfe.
// Fontes/preenchimento generosos de propósito — só a tabela de produtos (abaixo) precisa ficar
// apertada por causa das 15 colunas; o resto do documento não tem essa restrição de largura, e
// deixar tudo minúsculo só pra "combinar" com a tabela deixava a folha inteira com cara de
// miniatura, com bastante espaço em branco sobrando embaixo.
const cell = 'border border-black px-2 py-1.5 align-top';
const label = 'text-[8px] text-slate-600 leading-none';
const value = 'text-xs leading-snug';
// Tabela de produtos tem 15 colunas — precisa de célula/fonte bem mais apertada que o resto do
// documento pra caber na largura de uma folha A4 retrato.
const cellTight = 'border border-black px-1 py-1 align-top overflow-hidden';
const labelTight = 'text-[6.5px] text-slate-600 leading-none whitespace-nowrap';
const valueTight = 'text-[8px] leading-tight';

function Campo({ rotulo, children, className = '' }: { rotulo: string; children: React.ReactNode; className?: string }) {
  return (
    <td className={`${cell} ${className}`}>
      <p className={label}>{rotulo}</p>
      <p className={value}>{children}</p>
    </td>
  );
}

// Código de barras Code 128 (subconjunto C) da chave de acesso, igual ao do DANFE oficial: o leitor
// de nota do próprio sistema (e qualquer leitor de código de barras) consegue ler direto da tela.
// Era um padrão decorativo que não codificava nada. SVG com retângulos e zona de silêncio de 10
// módulos de cada lado; não usa flex/gap, então o zoom do navegador não junta as barras.
function BarrasChave({ chave }: { chave: string }) {
  const larguras = larguras128C(chave);
  if (!larguras) return null;
  const silencio = 10;
  let x = silencio;
  const barras: { x: number; w: number }[] = [];
  larguras.forEach((w, i) => {
    if (i % 2 === 0) barras.push({ x, w });
    x += w;
  });
  const total = x + silencio;
  return (
    <svg viewBox={`0 0 ${total} 1`} preserveAspectRatio="none" className="block w-full h-10" shapeRendering="crispEdges" role="img" aria-label="Código de barras da chave de acesso">
      {barras.map((b, i) => <rect key={i} x={b.x} y={0} width={b.w} height={1} fill="#000" />)}
    </svg>
  );
}

export default function DanfeNfe({ dados }: { dados: NotaCompletaNfe; valorBruto?: number | null }) {
  const chaveGrupos = dados.chaveAcesso.match(/.{1,4}/g) ?? [dados.chaveAcesso];
  // Só o total do XML: antes, sem a tag, caía no valor bruto do banco (outra origem) ou em R$ 0,00.
  const totalNota = dados.totais.total;

  return (
    // print:w-[194mm] trava a largura na área útil de uma folha A4 retrato (210mm - 2x8mm de
    // margem) SÓ na impressão/geração de PDF — na tela, o documento é fluido (sem largura fixa),
    // adaptando-se ao container de verdade. Uma tentativa de travar isso na tela também (achando
    // que resolveria o PDF cortado) causou uma regressão real: virou rígido demais e passou a
    // exigir scroll horizontal numa nota que antes cabia perfeitamente (achado do usuário). O PDF
    // cortado nunca foi um problema de largura na tela — era um bug na CAPTURA/geração do PDF em
    // si (já corrigido separadamente, ver baixarNotaXmlComoPdf.tsx e gerar-danfe-pdf.mjs).
    <div className="danfe bg-white text-black font-sans print:w-[194mm]" style={{ fontSize: '12px' }}>
      <table className="w-full border-collapse">
        <tbody>
          {/* Canhoto de recebimento — NF-e/Nº/Série ficam dentro da mesma caixa, no canto
              superior direito do texto, em vez de uma caixa separada (que sobrava espaço). */}
          <tr>
            <td className={`${cell} align-top`} colSpan={3}>
              <div className="flex justify-between items-start gap-3">
                <p className="text-[10px] leading-snug">
                  RECEBEMOS DE <strong>{dados.emitente.nome}</strong> OS PRODUTOS E/OU SERVIÇOS CONSTANTES DA NOTA FISCAL ELETRÔNICA
                  INDICADA ABAIXO. EMISSÃO: {formatDate(dados.dataEmissao)} VALOR TOTAL: {moedaOuTraco(totalNota)} DESTINATÁRIO: {dados.destinatario.nome} — {dados.destinatario.logradouro} {dados.destinatario.bairro} {dados.destinatario.municipio}-{dados.destinatario.uf}
                </p>
                <div className="text-right shrink-0 whitespace-nowrap">
                  <p className="font-bold text-sm leading-none">NF-e</p>
                  <p className="text-xs mt-1">Nº. {dados.numero.padStart(9, '0')}</p>
                  <p className="text-xs">Série {dados.serie.padStart(3, '0')}</p>
                </div>
              </div>
              <div className="flex mt-4 pt-1.5 border-t border-dashed border-slate-400 text-[9px]">
                <span className="flex-1">DATA DE RECEBIMENTO</span>
                <span className="flex-[2]">IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR</span>
              </div>
            </td>
          </tr>

          {/* Identificação do emitente | DANFE | chave de acesso */}
          <tr>
            <td className={`${cell} align-top`} style={{ width: '38%' }} rowSpan={2}>
              <p className="italic text-[9px]">IDENTIFICAÇÃO DO EMITENTE</p>
              <p className="font-bold text-base mt-1.5">{dados.emitente.nome}</p>
              <p className="text-xs mt-1">{dados.emitente.logradouro}</p>
              <p className="text-xs">{dados.emitente.bairro} — {dados.emitente.cep}</p>
              <p className="text-xs">{dados.emitente.municipio} - {dados.emitente.uf} {dados.emitente.fone && `Fone/Fax: ${dados.emitente.fone}`}</p>
            </td>
            <td className={`${cell} text-center align-middle`} style={{ width: 130 }} rowSpan={2}>
              <p className="font-bold text-2xl leading-none">DANFE</p>
              <p className="text-[9px] mt-2 leading-snug">Documento Auxiliar da Nota<br />Fiscal Eletrônica</p>
              <div className="flex items-center justify-center gap-1.5 mt-2 text-[10px]">
                <span>0 - ENTRADA</span>
                <span className="border border-black rounded-full w-5 h-5 flex items-center justify-center font-bold">{dados.tipoOperacao}</span>
              </div>
              <p className="text-[10px]">1 - SAÍDA</p>
              <p className="text-xs mt-2">Nº. {dados.numero.padStart(9, '0')}</p>
              <p className="text-xs">Série {dados.serie.padStart(3, '0')}</p>
              <p className="text-[9px] mt-1">Folha {dados.folha}</p>
            </td>
            <td className={`${cell} align-top`}>
              <p className={label}>CHAVE DE ACESSO</p>
              <BarrasChave chave={dados.chaveAcesso} />
              <p className="text-xs font-mono text-center mt-2">{chaveGrupos.join(' ')}</p>
              <p className="text-[9px] text-center text-slate-600 mt-1.5 leading-snug">Consulta de autenticidade no portal nacional da NF-e<br />www.nfe.fazenda.gov.br/portal ou no site da Sefaz Autorizadora</p>
            </td>
          </tr>
          <tr>
            <td className={cell}>
              <p className={label}>NATUREZA DA OPERAÇÃO</p>
              <p className={`${value} text-center font-medium mt-1.5`}>{dados.naturezaOperacao}</p>
              <p className={`${label} mt-3`}>PROTOCOLO DE AUTORIZAÇÃO DE USO</p>
              <p className="text-xs text-center font-medium mt-1">{dados.protocolo ? `${dados.protocolo} - ${formatDateTime(dados.dataAutorizacao)}` : '—'}</p>
            </td>
          </tr>
          <tr>
            <Campo rotulo="INSCRIÇÃO ESTADUAL">{dados.emitente.ie || '—'}</Campo>
            <Campo rotulo="INSCRIÇÃO ESTADUAL DO SUBST. TRIBUT.">—</Campo>
            <Campo rotulo="CNPJ">{dados.emitente.cnpjCpf}</Campo>
          </tr>

          {/* Destinatário / Remetente */}
          <tr><td colSpan={3} className={`${cell} italic text-[9px] py-1`}>DESTINATÁRIO / REMETENTE</td></tr>
          <tr>
            <td className={cell} colSpan={2}>
              <p className={label}>NOME / RAZÃO SOCIAL</p>
              <p className={`${value} font-semibold`}>{dados.destinatario.nome}</p>
            </td>
            <Campo rotulo="CNPJ / CPF">{dados.destinatario.cnpjCpf}</Campo>
          </tr>
          <tr>
            <td className={cell} colSpan={2}>
              <p className={label}>ENDEREÇO</p>
              <p className={value}>{dados.destinatario.logradouro}</p>
            </td>
            <Campo rotulo="DATA DA EMISSÃO">{formatDate(dados.dataEmissao)}</Campo>
          </tr>
          <tr>
            <Campo rotulo="BAIRRO / DISTRITO">{dados.destinatario.bairro}</Campo>
            <Campo rotulo="CEP">{dados.destinatario.cep}</Campo>
            <Campo rotulo="DATA DA SAÍDA/ENTRADA">{dados.dataSaidaEntrada ? formatDate(dados.dataSaidaEntrada) : '—'}</Campo>
          </tr>
          <tr>
            <Campo rotulo="MUNICÍPIO">{dados.destinatario.municipio}</Campo>
            <Campo rotulo="UF / FONE / FAX">{dados.destinatario.uf} {dados.destinatario.fone}</Campo>
            <Campo rotulo="HORA DA SAÍDA/ENTRADA">{dados.horaSaidaEntrada ? formatDateTime(dados.horaSaidaEntrada).split(' ')[1] ?? '—' : '—'}</Campo>
          </tr>

          {/* Fatura/Duplicata */}
          {dados.fatura && (
            <>
              <tr><td colSpan={3} className={`${cell} italic text-[9px] py-1`}>FATURA / DUPLICATA</td></tr>
              <tr>
                <td colSpan={3} className={cell}>
                  <div className="flex gap-8">
                    <div><p className={label}>NUM.</p><p className={value}>{dados.fatura.numero}</p></div>
                    {dados.fatura.vencimento && <div><p className={label}>VENC.</p><p className={value}>{formatDate(dados.fatura.vencimento)}</p></div>}
                    {dados.fatura.valor && <div><p className={label}>VALOR</p><p className={value}>{moedaOuTraco(dados.fatura.valor)}</p></div>}
                  </div>
                </td>
              </tr>
            </>
          )}

          {/* Cálculo do imposto */}
          <tr><td colSpan={3} className={`${cell} italic text-[9px] py-1`}>CÁLCULO DO IMPOSTO</td></tr>
          <tr>
            <td colSpan={3} className="p-0">
              <table className="w-full border-collapse">
                <tbody>
                  <tr>
                    <Campo rotulo="BASE DE CÁLC. DO ICMS">{moedaOuTraco(dados.totais.baseCalculoIcms)}</Campo>
                    <Campo rotulo="VALOR DO ICMS">{moedaOuTraco(dados.totais.valorIcms)}</Campo>
                    <Campo rotulo="BASE DE CÁLC. ICMS S.T.">{moedaOuTraco(dados.totais.baseCalculoIcmsSt)}</Campo>
                    <Campo rotulo="VALOR DO ICMS SUBST.">{moedaOuTraco(dados.totais.valorIcmsSt)}</Campo>
                    <Campo rotulo="V. IMP. IMPORTAÇÃO">{moedaOuTraco(dados.totais.valorImportacao)}</Campo>
                    <Campo rotulo="V. ICMS UF REMET.">{moedaOuTraco(dados.totais.valorIcmsUfRemetente)}</Campo>
                    <Campo rotulo="V. FCP UF DEST.">{moedaOuTraco(dados.totais.valorFcpUfDestino)}</Campo>
                    <Campo rotulo="VALOR DO PIS">{moedaOuTraco(dados.totais.valorPis)}</Campo>
                    <Campo rotulo="V. TOTAL PRODUTOS">{moedaOuTraco(dados.totais.produtos)}</Campo>
                  </tr>
                  <tr>
                    <Campo rotulo="VALOR DO FRETE">{moedaOuTraco(dados.totais.frete)}</Campo>
                    <Campo rotulo="VALOR DO SEGURO">{moedaOuTraco(dados.totais.seguro)}</Campo>
                    <Campo rotulo="DESCONTO">{moedaOuTraco(dados.totais.desconto)}</Campo>
                    <Campo rotulo="OUTRAS DESPESAS">{moedaOuTraco(dados.totais.outrasDespesas)}</Campo>
                    <Campo rotulo="VALOR TOTAL IPI">{moedaOuTraco(dados.totais.valorIpi)}</Campo>
                    <Campo rotulo="V. ICMS UF DEST.">{moedaOuTraco(dados.totais.valorIcmsUfDestino)}</Campo>
                    <Campo rotulo="V. TOT. TRIB.">{moedaOuTraco(dados.totais.valorTotalTributos)}</Campo>
                    <Campo rotulo="VALOR DA COFINS">{moedaOuTraco(dados.totais.valorCofins)}</Campo>
                    <Campo rotulo="V. TOTAL DA NOTA" className="font-bold">{moedaOuTraco(totalNota)}</Campo>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          {/* Transportadora / Volumes */}
          <tr><td colSpan={3} className={`${cell} italic text-[9px] py-1`}>TRANSPORTADOR / VOLUMES TRANSPORTADOS</td></tr>
          <tr>
            <td colSpan={3} className="p-0">
              <table className="w-full border-collapse">
                <tbody>
                  <tr>
                    <Campo rotulo="NOME / RAZÃO SOCIAL" className="w-1/3">{dados.transportadora?.nome || '—'}</Campo>
                    <Campo rotulo="FRETE POR CONTA">{dados.transportadora?.frete || '9-Sem Transporte'}</Campo>
                    <Campo rotulo="PLACA DO VEÍCULO">{dados.transportadora?.placa || '—'}</Campo>
                    <Campo rotulo="UF">{dados.transportadora?.ufVeiculo || '—'}</Campo>
                  </tr>
                  <tr>
                    <Campo rotulo="ENDEREÇO" className="w-1/3">—</Campo>
                    <Campo rotulo="MUNICÍPIO">{dados.transportadora?.municipio || '—'}</Campo>
                    <Campo rotulo="UF">{dados.transportadora?.uf || '—'}</Campo>
                    <Campo rotulo="INSCRIÇÃO ESTADUAL">—</Campo>
                  </tr>
                  <tr>
                    <Campo rotulo="QUANTIDADE">{dados.volumes?.quantidade || '—'}</Campo>
                    <Campo rotulo="ESPÉCIE">{dados.volumes?.especie || '—'}</Campo>
                    <Campo rotulo="MARCA">{dados.volumes?.marca || '—'}</Campo>
                    <Campo rotulo="PESO BRUTO / LÍQUIDO">{dados.volumes ? `${dados.volumes.pesoBruto || '—'} / ${dados.volumes.pesoLiquido || '—'}` : '—'}</Campo>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          {/* Dados dos produtos/serviços — tabela mais apertada que o resto do documento (célula
              e fonte menores) porque tem 15 colunas pra caber na largura de uma folha retrato. */}
          <tr><td colSpan={3} className={`${cell} italic text-[9px] py-1`}>DADOS DOS PRODUTOS / SERVIÇOS</td></tr>
          <tr>
            <td colSpan={3} className="p-0">
              <table className="w-full border-collapse table-fixed">
                <thead>
                  <tr>
                    {[
                      ['CÓDIGO', '8%'], ['DESCRIÇÃO', '18%'], ['NCM/SH', '7%'], ['O/CSOSN', '6%'], ['CFOP', '5%'],
                      ['UN', '5%'], ['QUANT', '6%'], ['VL UNIT', '7%'], ['VL TOTAL', '7%'], ['VL DESC', '6%'],
                      ['B.CÁLC ICMS', '7%'], ['VL ICMS', '6%'], ['VL IPI', '6%'], ['ALÍQ ICMS', '5%'], ['ALÍQ IPI', '5%'],
                    ].map(([h, w]) => (
                      <th key={h} style={{ width: w }} className={`${cellTight} ${labelTight} font-normal text-left`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dados.itens.map((item, i) => (
                    <tr key={i}>
                      <td className={`${cellTight} ${valueTight} truncate`}>{item.codigo}</td>
                      <td className={`${cellTight} ${valueTight}`}>{item.descricao}</td>
                      <td className={`${cellTight} ${valueTight} truncate`}>{item.ncm}</td>
                      <td className={`${cellTight} ${valueTight} truncate`}>{item.cst}</td>
                      <td className={`${cellTight} ${valueTight} truncate`}>{item.cfop}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{item.unidade}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{numeroOuTraco(item.quantidade, 2)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{numeroOuTraco(item.valorUnitario, 2)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{moedaOuTraco(item.valorTotal)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{moedaOuTraco(item.valorDesconto)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{moedaOuTraco(item.baseCalculoIcms)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{moedaOuTraco(item.valorIcms)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{moedaOuTraco(item.valorIpi)}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{item.aliquotaIcms}</td>
                      <td className={`${cellTight} ${valueTight} text-right truncate`}>{item.aliquotaIpi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* Dados adicionais */}
          <tr><td colSpan={3} className={`${cell} italic text-[9px] py-1`}>DADOS ADICIONAIS</td></tr>
          <tr>
            <td className={cell} colSpan={2}>
              <p className={label}>INFORMAÇÕES COMPLEMENTARES</p>
              <p className="text-xs whitespace-pre-wrap mt-1">{dados.informacoesComplementares || '—'}</p>
            </td>
            <td className={cell}>
              <p className={label}>RESERVADO AO FISCO</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
