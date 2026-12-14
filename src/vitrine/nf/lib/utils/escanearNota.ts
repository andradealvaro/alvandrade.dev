// Regras puras do leitor de nota (câmera do celular): entender o que o código de barras da DANFE devolveu,
// montar a busca e decidir o que fazer com o resultado. Sem rede e sem câmera, para ter teste.
//
// O código de barras da DANFE (Code 128) é a chave de acesso de 44 dígitos. Layout da chave:
// UF(2) AAMM(4) CNPJ(14) modelo(2) série(3) número(9) tipo de emissão(1) código(8) dígito(1).
// A tabela de notas NÃO guarda a chave; guarda número e CNPJ, e há índice único (número + CNPJ) entre as
// notas ativas, então uma chave aponta para no máximo uma nota.
import { chaveNFeValida } from '@/vitrine/nf/lib/utils/chaveNfe';
import { formatCNPJ } from '@/vitrine/nf/lib/utils/formatacao';
import { valorFiltroSeguro } from '@/vitrine/nf/lib/utils/postgrestFilter';
import { andamentoDaNota } from '@/vitrine/nf/lib/utils/buscaRapida';

export type MotivoLeituraInvalida = 'vazia' | 'tamanho' | 'digito';

export type TipoChave = 'nfe' | 'nfse';

export type LeituraNota =
  | { ok: true; tipo: TipoChave; chave: string; cnpj: string; numero: string; anoMes: string }
  | { ok: false; motivo: MotivoLeituraInvalida };

/**
 * O QR Code das notas traz um link, não só os números: NFS-e nacional (`...ConsultaPublica/?tpc=1&chave=<50 dígitos>`)
 * e NFC-e (`...?p=<44 dígitos>|2|1|...` ou `?chNFe=<44 dígitos>`). Código de barras, digitação e colagem trazem só dígitos
 * (com espaços). Devolve só os dígitos da chave, ou vazio se o texto é um link sem chave reconhecível.
 */
export function extrairDigitosDaChave(bruto: string): string {
  const texto = (bruto ?? '').trim();
  if (/[a-z]/i.test(texto)) {
    const m = texto.match(/[?&;](?:chave|chNFe|p)=(\d{44,50})(?!\d)/i);
    return m ? m[1] : '';
  }
  return texto.replace(/\D/g, '');
}

/**
 * Texto lido pela câmera (ou digitado/colado) -> chave validada com CNPJ e número da nota.
 * Aceita a chave da NF-e/NFC-e (44 dígitos, com dígito verificador conferido) e a da NFS-e nacional (50 dígitos:
 * município 7, ambiente 1, tipo de inscrição 1, CNPJ do prestador 14, número 13, AAMM 4, código 9, DV 1). O dígito
 * verificador da NFS-e não é conferido (fórmula não confirmada): o resto da estrutura é.
 */
export function interpretarLeitura(bruto: string): LeituraNota {
  const digitos = extrairDigitosDaChave(bruto);
  if (digitos.length === 0) return { ok: false, motivo: 'vazia' };
  if (digitos.length === 50) {
    const mes = Number(digitos.slice(38, 40));
    const numero = digitos.slice(23, 36).replace(/^0+/, '');
    // Só prestador com CNPJ (tipo de inscrição 2): é o que o sistema usa para achar a nota.
    if (digitos[8] !== '2' || mes < 1 || mes > 12 || !numero) return { ok: false, motivo: 'digito' };
    return { ok: true, tipo: 'nfse', chave: digitos, cnpj: digitos.slice(9, 23), numero, anoMes: digitos.slice(36, 40) };
  }
  if (digitos.length !== 44) return { ok: false, motivo: 'tamanho' };
  if (!chaveNFeValida(digitos)) return { ok: false, motivo: 'digito' };
  // Outros códigos de 44 dígitos (ex.: boleto) passam no dígito verificador de vez em quando (1 em 11):
  // exige também modelo 55 (NF-e) ou 65 (NFC-e) e um mês válido (AAMM) para cortar esses falsos positivos.
  const modelo = digitos.slice(20, 22);
  const mes = Number(digitos.slice(4, 6));
  if ((modelo !== '55' && modelo !== '65') || mes < 1 || mes > 12) return { ok: false, motivo: 'digito' };
  const numero = digitos.slice(25, 34).replace(/^0+/, '');
  if (!numero) return { ok: false, motivo: 'digito' };
  return { ok: true, tipo: 'nfe', chave: digitos, cnpj: digitos.slice(6, 20), numero, anoMes: digitos.slice(2, 6) };
}

export const MENSAGEM_LEITURA_INVALIDA: Record<MotivoLeituraInvalida, string> = {
  vazia: 'Digite ou cole os números da chave de acesso (44 da NF-e ou 50 da NFS-e).',
  tamanho: 'A chave de acesso tem 44 números (NF-e) ou 50 (NFS-e). Confira o que foi lido ou digitado.',
  digito: 'Essa chave não é válida (confira os números). Leia de novo ou confira o que digitou.',
};

/** Orientação ao vivo no leitor quando a câmera vê um código mas a leitura não fecha: depende do que deu errado. */
export const ORIENTACAO_AO_VIVO: Record<Exclude<MotivoLeituraInvalida, 'vazia'>, string> = {
  tamanho: 'Código cortado: afaste um pouco e deixe o código de barras inteiro no quadro.',
  digito: 'Imagem pouco nítida: segure firme, aproxime e espere o foco.',
};

/** "2610" -> "outubro de 2026" (AAMM da chave). */
export function descricaoAnoMes(anoMes: string): string {
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const mes = Number(anoMes.slice(2, 4));
  if (!/^\d{4}$/.test(anoMes) || mes < 1 || mes > 12) return '';
  return `${meses[mes - 1]} de 20${anoMes.slice(0, 2)}`;
}

/** Dígitos da chave em grupos de 4, como vêm impressos na DANFE. */
export function agruparChave(digitos: string): string {
  return digitos.replace(/\D/g, '').slice(0, 50).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export interface SituacaoDigitacao { digitos: number; valida: boolean; mensagem: string | null }

/** O que mostrar enquanto a pessoa digita: contador e se a chave já está válida. */
export function situacaoDigitacao(texto: string): SituacaoDigitacao {
  const digitos = extrairDigitosDaChave(texto);
  const leitura = interpretarLeitura(texto);
  if (leitura.ok) return { digitos: digitos.length, valida: true, mensagem: null };
  const completa = digitos.length === 44 || digitos.length === 50;
  return { digitos: digitos.length, valida: false, mensagem: completa ? MENSAGEM_LEITURA_INVALIDA.digito : null };
}

/**
 * Condição do `.or()` do PostgREST para achar a nota: número parecido E CNPJ igual (como 14 dígitos ou
 * formatado, porque uma parte antiga das notas guarda o CNPJ com pontuação). O número é conferido em
 * seguida, de forma exata, por `classificarResultado`.
 */
export function condicaoBuscaNota(cnpj: string, numero: string): string {
  return `and(numero_nf.ilike.%${numero}%,or(cnpj.eq.${cnpj},cnpj.eq.${valorFiltroSeguro(formatCNPJ(cnpj))}))`;
}

const semZeros = (s: string | null | undefined) => (s ?? '').replace(/\D/g, '').replace(/^0+/, '');

type PerfilNome = { nome: string } | { nome: string }[] | null;

export interface NotaEncontrada {
  id: string;
  numero_nf: string | null;
  razao_social: string | null;
  cnpj: string | null;
  obra_id: string;
  cancelada: boolean | null;
  dispensada: boolean | null;
  status_proc_obra: string | null;
  status_proc_escritorio: string | null;
  responsavel_escritorio: string | null;
  obra: { nome: string; slug: string } | { nome: string; slug: string }[] | null;
  // Contexto para mostrar de quem e de quando é cada situação (opcionais: nem toda busca os traz).
  valor_bruto?: number | null;
  data_emissao?: string | null;
  data_proc_obra?: string | null;
  resp_obra_profile?: PerfilNome;
  cancelada_em?: string | null;
  cancelada_por_profile?: PerfilNome;
  dispensada_em?: string | null;
  dispensada_por_profile?: PerfilNome;
  // Caminho da nota: escritório e engenharia (quem fez e quando).
  data_proc_escritorio?: string | null;
  resp_escritorio_profile?: PerfilNome;
  status_proc_engenharia?: string | null;
  data_proc_engenharia?: string | null;
  resp_engenharia_profile?: PerfilNome;
}

/** Colunas da busca da nota no leitor (com o contexto de quem aprovou/cancelou/dispensou). */
export const COLUNAS_NOTA_LEITOR =
  'id, numero_nf, razao_social, cnpj, obra_id, cancelada, dispensada, status_proc_obra, status_proc_escritorio, responsavel_escritorio, ' +
  'valor_bruto, data_emissao, data_proc_obra, data_proc_escritorio, status_proc_engenharia, data_proc_engenharia, cancelada_em, dispensada_em, obra:obras(nome, slug), ' +
  'resp_escritorio_profile:profiles!notas_fiscais_resp_proc_escritorio_fkey(nome), ' +
  'resp_engenharia_profile:profiles!notas_fiscais_resp_proc_engenharia_fkey(nome), ' +
  'resp_obra_profile:profiles!notas_fiscais_resp_proc_obra_fkey(nome), ' +
  'cancelada_por_profile:profiles!notas_fiscais_cancelada_por_fkey(nome), ' +
  'dispensada_por_profile:profiles!notas_fiscais_dispensada_por_fkey(nome)';

const nomeDoPerfil = (p: PerfilNome | undefined): string | null => (Array.isArray(p) ? p[0]?.nome : p?.nome) ?? null;

/** "29/10 às 10:12" (horário de Brasília), ou "" se a data não existe ou é inválida. */
export function dataHoraCurta(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const partes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  const p = (t: string) => partes.find(x => x.type === t)?.value ?? '';
  return `${p('day')}/${p('month')} às ${p('hour')}:${p('minute')}`;
}

export interface ContextoDaNota { tom: 'ok' | 'aviso' | 'neutro' | 'pendente'; titulo: string; detalhe: string }

/**
 * O que dizer sobre a situação da nota na Adm. de Obras, com quem fez e quando: em vez de só "já aprovada", "Aprovada pela
 * Adm. de Obras por Fulano em 29/10 às 10:12". Cancelada e dispensada vêm antes (fora do fluxo de aprovação).
 */
export function contextoDaNota(nota: NotaEncontrada): ContextoDaNota {
  const quem = (p: PerfilNome | undefined, em: string | null | undefined) => {
    const nome = nomeDoPerfil(p);
    const quando = dataHoraCurta(em);
    return [nome ? `por ${nome}` : '', quando ? `em ${quando}` : ''].filter(Boolean).join(' ');
  };
  if (nota.cancelada) return { tom: 'aviso', titulo: 'Nota cancelada', detalhe: quem(nota.cancelada_por_profile, nota.cancelada_em) || 'Fora do fluxo de processamento.' };
  if (nota.dispensada) return { tom: 'neutro', titulo: 'Nota dispensada', detalhe: quem(nota.dispensada_por_profile, nota.dispensada_em) || 'Fora do fluxo de processamento.' };
  if (nota.status_proc_obra === 'realizado') return { tom: 'ok', titulo: 'Já aprovada pela Adm. de Obras', detalhe: quem(nota.resp_obra_profile, nota.data_proc_obra) };
  if (nota.status_proc_obra === 'dispensado') return { tom: 'neutro', titulo: 'Não precisa da Adm. de Obras', detalhe: 'Segue direto para o escritório.' };
  return { tom: 'pendente', titulo: 'Aguardando a Adm. de Obras', detalhe: '' };
}

export type ResultadoBusca =
  | { tipo: 'uma'; nota: NotaEncontrada }
  | { tipo: 'varias'; notas: NotaEncontrada[] }
  | { tipo: 'nenhuma' };

/** Só vale número IGUAL ao da chave (zeros à esquerda não contam): "1234" não pode achar "51234". */
export function classificarResultado(linhas: NotaEncontrada[], numero: string): ResultadoBusca {
  const alvo = semZeros(numero);
  const exatas = linhas.filter(n => semZeros(n.numero_nf) === alvo);
  if (exatas.length === 0) return { tipo: 'nenhuma' };
  if (exatas.length === 1) return { tipo: 'uma', nota: exatas[0] };
  return { tipo: 'varias', notas: exatas };
}

export function obraDaNotaEncontrada(nota: Pick<NotaEncontrada, 'obra'>): { nome: string; slug: string } | null {
  return Array.isArray(nota.obra) ? nota.obra[0] ?? null : nota.obra;
}

/** Endereço que abre a obra com a nota destacada e, se der, a janela de aprovação da Adm. de Obras. */
export function enderecoDaNota(nota: NotaEncontrada): string | null {
  const obra = obraDaNotaEncontrada(nota);
  if (!obra?.slug) return null;
  return `/obras/${obra.slug}?nf=${nota.id}&processar=adm`;
}

export type SituacaoAprovacaoAdm =
  | { pode: true }
  | { pode: false; motivo: 'cancelada' | 'dispensada' | 'ja_aprovada' | 'sem_etapa_obra' | 'sem_permissao' };

/**
 * Pode abrir a janela de aprovação da Adm. de Obras para esta nota? Mesmas barreiras da tabela: nota
 * cancelada ou dispensada não aceita marcação, nota já aprovada pela Adm. não precisa de nova, e é preciso
 * ter a permissão de alterar o status da obra.
 */
export function situacaoAprovacaoAdm(
  nota: Pick<NotaEncontrada, 'cancelada' | 'dispensada' | 'status_proc_obra' | 'status_proc_escritorio' | 'responsavel_escritorio'>,
  podeAlterarStatusObra: boolean,
): SituacaoAprovacaoAdm {
  if (nota.cancelada) return { pode: false, motivo: 'cancelada' };
  if (nota.dispensada) return { pode: false, motivo: 'dispensada' };
  if (nota.status_proc_obra === 'realizado') return { pode: false, motivo: 'ja_aprovada' };
  if (nota.status_proc_obra === 'dispensado') return { pode: false, motivo: 'sem_etapa_obra' };
  if (!podeAlterarStatusObra) return { pode: false, motivo: 'sem_permissao' };
  return { pode: true };
}

export const MENSAGEM_SEM_APROVACAO: Record<Exclude<SituacaoAprovacaoAdm, { pode: true }>['motivo'], string> = {
  cancelada: 'Esta nota está cancelada, então não pode ser aprovada.',
  dispensada: 'Esta nota está dispensada, então não pode ser aprovada.',
  ja_aprovada: 'Esta nota já foi aprovada pela Adm. de Obras.',
  sem_etapa_obra: 'Notas desta obra não precisam da aprovação da Adm. de Obras.',
  sem_permissao: 'Você não tem permissão para aprovar pela Adm. de Obras. A nota foi localizada e destacada.',
};

/** Resumo curto da nota para a lista de "várias encontradas". */
export function descricaoDaNota(nota: NotaEncontrada): string {
  const obra = obraDaNotaEncontrada(nota)?.nome ?? 'Obra';
  const andamento = andamentoDaNota(nota);
  return `${obra} · ${andamento === 'cancelada' ? 'cancelada' : andamento === 'processada' ? 'processada' : andamento === 'aguardando_escritorio' ? 'aguarda o escritório' : 'aguarda a obra'}`;
}

export type EstadoPasso = 'feito' | 'atual' | 'espera' | 'nao_se_aplica';
export interface PassoDaNota { chave: 'recebida' | 'obra' | 'escritorio' | 'engenharia'; titulo: string; estado: EstadoPasso; detalhe: string }

const ROTULO_SETOR: Record<string, string> = { suprimentos: 'Suprimentos', contratos: 'Contratos', financeiro: 'Financeiro', rh: 'RH' };

/**
 * O caminho da nota em etapas, com quem fez e quando: recebida, Adm. de Obras, escritório e (só se já foi feita) engenharia.
 * Só entra o que o sistema registra: nada é presumido. A engenharia só aparece quando já foi concluída, porque se ela é
 * exigida depende da configuração da obra, que este resumo não consulta. Nota cancelada ou dispensada não tem caminho.
 */
export function caminhoDaNota(nota: NotaEncontrada, recebimentos: { quando: string; quem: string | null }[] | null): PassoDaNota[] {
  if (nota.cancelada || nota.dispensada) return [];
  const quem = (p: PerfilNome | undefined, em: string | null | undefined) => {
    const nome = nomeDoPerfil(p);
    const quando = dataHoraCurta(em);
    return [nome, quando].filter(Boolean).join(' · ');
  };
  const passos: PassoDaNota[] = [];
  // null = ainda não sabemos (carregando ou a consulta falhou): não dizer "sem registro" sem ter certeza.
  const ultimo = recebimentos?.[0];
  if (recebimentos === null) passos.push({ chave: 'recebida', titulo: 'Recebida', estado: 'espera', detalhe: 'Verificando…' });
  else passos.push(ultimo
    ? { chave: 'recebida', titulo: 'Recebida', estado: 'feito', detalhe: [ultimo.quem, dataHoraCurta(ultimo.quando)].filter(Boolean).join(' · ') + (recebimentos.length > 1 ? ` (+${recebimentos.length - 1})` : '') }
    : { chave: 'recebida', titulo: 'Recebida', estado: 'espera', detalhe: 'Sem registro de recebimento' });
  const semEtapaObra = nota.status_proc_obra === 'dispensado';
  // Para o escritório tanto faz se a obra aprovou ou se não precisa: a vez é dele.
  const obraFeita = semEtapaObra || nota.status_proc_obra === 'realizado';
  passos.push(semEtapaObra
    ? { chave: 'obra', titulo: 'Adm. de Obras', estado: 'nao_se_aplica', detalhe: 'Não se aplica' }
    : obraFeita
    ? { chave: 'obra', titulo: 'Adm. de Obras', estado: 'feito', detalhe: quem(nota.resp_obra_profile, nota.data_proc_obra) }
    : { chave: 'obra', titulo: 'Adm. de Obras', estado: 'atual', detalhe: 'Aguardando' });
  const setor = nota.responsavel_escritorio ? ROTULO_SETOR[nota.responsavel_escritorio] : undefined;
  const tituloEsc = setor ? `Escritório (${setor})` : 'Escritório';
  if (nota.status_proc_escritorio === 'dispensado' || nota.responsavel_escritorio === 'dispensado') {
    passos.push({ chave: 'escritorio', titulo: 'Escritório', estado: 'nao_se_aplica', detalhe: 'Dispensado' });
  } else if (nota.status_proc_escritorio === 'realizado') {
    passos.push({ chave: 'escritorio', titulo: tituloEsc, estado: 'feito', detalhe: quem(nota.resp_escritorio_profile, nota.data_proc_escritorio) });
  } else {
    passos.push({ chave: 'escritorio', titulo: tituloEsc, estado: obraFeita ? 'atual' : 'espera', detalhe: obraFeita ? 'Aguardando' : 'Depois da Adm. de Obras' });
  }
  if (nota.status_proc_engenharia === 'realizado') {
    passos.push({ chave: 'engenharia', titulo: 'Engenharia', estado: 'feito', detalhe: quem(nota.resp_engenharia_profile, nota.data_proc_engenharia) });
  }
  return passos;
}
