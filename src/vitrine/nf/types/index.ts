export interface PerfilPermissao {
  id: string;
  nome: string;
  is_admin: boolean;
  pode_fazer_upload: boolean;
  pode_alterar_status_obra: boolean;
  pode_processar_suprimentos: boolean;
  pode_processar_contratos: boolean;
  pode_processar_financeiro: boolean;
  pode_processar_rh: boolean;
  pode_alterar_status_medicao: boolean;
  // Coluna "Engenharia" do Status do Fluxo (2026-10-05) — independente de
  // pode_alterar_status_obra, mesmo padrão de pode_alterar_status_medicao.
  pode_alterar_status_engenharia: boolean;
  pode_desfazer_acao: boolean;
  pode_adicionar_observacao: boolean;
  pode_exportar_excel: boolean;
  pode_baixar_arquivo: boolean;
  pode_editar_campos_nf: boolean;
  pode_excluir_nf: boolean;
  pode_sincronizar_qive: boolean;
  pode_editar_changelog: boolean;
  pode_rejeitar_nota_qive: boolean;
  pode_ver_saude_sistema: boolean;
  pode_forcar_sincronizacao_qive: boolean;
  pode_mover_nf_obra: boolean;
  // Fora do sistema genérico de PermissaoKey/PERMISSAO_LABELS de propósito: são as únicas
  // permissões que exigem já tê-las pra conceder a outra pessoa (ver migration
  // 20260715210000_proprietario_e_lixeira.sql) — misturar com o grid de checkboxes comum
  // ("marcar todas" etc.) falharia silenciosamente pra quem não tem a flag.
  pode_excluir_obra: boolean;
  pode_excluir_usuario: boolean;
  created_at: string;
}

export type PermissaoKey = keyof Omit<PerfilPermissao, 'id' | 'nome' | 'is_admin' | 'created_at' | 'pode_excluir_obra' | 'pode_excluir_usuario'>;

export const PERMISSAO_LABELS: Record<PermissaoKey, string> = {
  pode_fazer_upload: 'Fazer upload',
  pode_alterar_status_obra: 'Alterar status Adm. de Obras',
  pode_processar_suprimentos: 'Processar escritório · Suprimentos',
  pode_processar_contratos: 'Processar escritório · Contratos',
  pode_processar_financeiro: 'Processar escritório · Financeiro',
  pode_processar_rh: 'Processar escritório · RH',
  pode_alterar_status_medicao: 'Alterar status Medição',
  pode_alterar_status_engenharia: 'Alterar status Engenharia',
  pode_desfazer_acao: 'Desfazer ação',
  pode_adicionar_observacao: 'Adicionar observação',
  pode_exportar_excel: 'Exportar Excel',
  pode_baixar_arquivo: 'Baixar arquivo',
  pode_editar_campos_nf: 'Editar campos da NF',
  pode_excluir_nf: 'Excluir NF',
  pode_sincronizar_qive: 'Sincronizar notas da Qive',
  pode_editar_changelog: 'Editar novidades (changelog)',
  pode_rejeitar_nota_qive: 'Rejeitar nota da fila da Qive',
  pode_ver_saude_sistema: 'Ver Saúde do Sistema',
  pode_forcar_sincronizacao_qive: 'Forçar sincronização manual da Qive',
  pode_mover_nf_obra: 'Mover NF para outra obra',
};

export interface Profile {
  id: string;
  nome: string;
  email: string;
  perfil_id: string | null;
  ativo: boolean;
  created_at: string;
  foto_path?: string | null;
  tema: 'light' | 'dark' | null;
  densidade: 'confortavel' | 'compacta' | null;
  tamanho_fonte: 'pequena' | 'media' | 'grande' | null;
  novidades_vistas_em?: string | null;
  alertas_sistema_vistos_em?: string | null;
  papel_parede?: string | null;
  layout_obras?: 'grade' | 'carrossel' | 'compacta' | null;
  ultima_atividade?: string | null;
  deleted_at?: string | null;
  deleted_by?: string | null;
  deve_trocar_senha?: boolean;
  tutorial_visto?: boolean;
  obra_padrao_id?: string | null;
  // Quando true, toda obra NOVA que for criada já entra liberada pra este usuário automaticamente
  // (via trigger no banco) — não é retroativo, só afeta obras criadas DEPOIS de marcar. Pedido do
  // usuário 2026-08-06.
  autoriza_obras_novas?: boolean;
  perfis_permissao?: PerfilPermissao;
}

export interface Novidade {
  id: string;
  titulo: string;
  mensagem: string;
  created_by: string | null;
  created_at: string;
  deleted_at?: string | null;
  deleted_by?: string | null;
}

export interface ChangelogVersao {
  id: string;
  versao: string;
  resumo: string;
  autor_nome: string;
  created_at: string;
  created_by: string | null;
}

export interface UsuarioPermissoesOverride {
  id: string;
  user_id: string;
  overrides: Partial<Record<PermissaoKey, boolean>>;
  created_at: string;
}

export interface Obra {
  id: string;
  slug: string;
  nome: string;
  codigo: string;
  cliente: string;
  status: 'ativa' | 'inativa';
  created_at: string;
  icone_path?: string | null;
  /** @deprecated substituído pelos campos endereco_* estruturados */
  endereco?: string | null;
  cnpj?: string | null;
  cno?: string | null;
  cep?: string | null;
  endereco_estado?: string | null;
  endereco_cidade?: string | null;
  endereco_rua?: string | null;
  endereco_numero?: string | null;
  endereco_complemento?: string | null;
  resumo_servicos?: string | null;
  formato_contratacao?: 'empreitada_global' | 'pmg' | null;
  data_inicio?: string | null;
  arquivada_em?: string | null;
  deleted_at?: string | null;
  deleted_by?: string | null;
  nfs_pendentes?: number;
  /** Notas não processadas vencidas / vencendo em até 7 dias (lista de Obras); ausente enquanto carrega. */
  vencimentos?: { vencidas: number; vencendo: number };
  eh_administrativa?: boolean;
  // Coluna "Engenharia" do Status do Fluxo (2026-10-05): default false — só obras
  // marcadas explicitamente exigem a 2ª liberação, além do interruptor global
  // em _engenharia_config (feature ainda em teste).
  exige_engenharia?: boolean;
}

export const ESTADOS_BR = [
  { uf: 'AC', nome: 'Acre' }, { uf: 'AL', nome: 'Alagoas' }, { uf: 'AP', nome: 'Amapá' },
  { uf: 'AM', nome: 'Amazonas' }, { uf: 'BA', nome: 'Bahia' }, { uf: 'CE', nome: 'Ceará' },
  { uf: 'DF', nome: 'Distrito Federal' }, { uf: 'ES', nome: 'Espírito Santo' }, { uf: 'GO', nome: 'Goiás' },
  { uf: 'MA', nome: 'Maranhão' }, { uf: 'MT', nome: 'Mato Grosso' }, { uf: 'MS', nome: 'Mato Grosso do Sul' },
  { uf: 'MG', nome: 'Minas Gerais' }, { uf: 'PA', nome: 'Pará' }, { uf: 'PB', nome: 'Paraíba' },
  { uf: 'PR', nome: 'Paraná' }, { uf: 'PE', nome: 'Pernambuco' }, { uf: 'PI', nome: 'Piauí' },
  { uf: 'RJ', nome: 'Rio de Janeiro' }, { uf: 'RN', nome: 'Rio Grande do Norte' }, { uf: 'RS', nome: 'Rio Grande do Sul' },
  { uf: 'RO', nome: 'Rondônia' }, { uf: 'RR', nome: 'Roraima' }, { uf: 'SC', nome: 'Santa Catarina' },
  { uf: 'SP', nome: 'São Paulo' }, { uf: 'SE', nome: 'Sergipe' }, { uf: 'TO', nome: 'Tocantins' },
] as const;

export interface UsuarioObra {
  id: string;
  user_id: string;
  obra_id: string;
}

export type StatusExtracao = 'sucesso' | 'erro' | 'revisao_necessaria';
export type StatusFluxo = 'pendente' | 'realizado';
export type StatusEscritorio = 'pendente' | 'realizado' | 'dispensado';
/** 'dispensado': a obra da nota não pede essa etapa (obras.dispensa_aprovacao_obra). Quem grava é só o banco. */
export type StatusObra = StatusFluxo | 'dispensado';
export type ResponsavelEscritorio = 'suprimentos' | 'contratos' | 'financeiro' | 'rh' | 'dispensado';
export type TipoDocumento = 'material' | 'servico';

export const RESPONSAVEL_ESCRITORIO_LABELS: Record<ResponsavelEscritorio, string> = {
  suprimentos: 'Suprimentos',
  contratos: 'Contratos',
  financeiro: 'Financeiro',
  rh: 'RH',
  dispensado: 'Dispensado',
};

// Feature de comprovante de pagamento removida (2026-10-13, pedido do usuário — "nunca mais vou
// usar isso"): coluna `status_pagamento` continua existindo em `notas_fiscais` (gravada por um
// gatilho no banco que não dispara mais, já que `pagamentos_nf` não recebe mais inserts), mantida
// só porque `api/perguntar-nf/route.ts` ainda filtra NFs vencidas por ela. Tipo mantido só por
// isso — toda a UI/fluxo de confirmação de pagamento (filtro, badge, modal, tela de settings) foi
// removida.
export type StatusPagamento = 'pendente' | 'parcial' | 'pago' | 'pago_com_juros';

export interface NotaFiscal {
  id: string;
  obra_id: string;
  numero_nf: string;
  razao_social: string | null;
  cnpj: string | null;
  data_emissao: string | null;
  data_vencimento: string | null;
  // true quando alguém preencheu manualmente (ver InlineCell em NFTable.tsx) — distingue de um
  // valor real extraído do XML/IA, que nunca deve poder ser sobrescrito na tela.
  vencimento_inserido_manualmente: boolean;
  valor_bruto: number | null;
  valor_liquido: number | null;
  tipo_documento: TipoDocumento | null;
  nome_arquivo_original: string | null;
  nome_arquivo_renomeado: string | null;
  storage_path: string | null;
  status_extracao: StatusExtracao;
  status_proc_obra: StatusObra;
  status_proc_escritorio: StatusEscritorio;
  status_medicao: StatusFluxo;
  responsavel_escritorio: ResponsavelEscritorio;
  resp_escritorio_definido_por: string | null;
  resp_escritorio_definido_em: string | null;
  resp_proc_obra: string | null;
  data_proc_obra: string | null;
  // Checklist obrigatório ao marcar Processamento Obra como aprovado — mostrado no tooltip do
  // badge "Aprovado" (NFTable.tsx), não mais duplicado em observacoes/Comentários.
  como_nota_foi_enviada: string | null;
  resp_proc_escritorio: string | null;
  data_proc_escritorio: string | null;
  resp_medicao: string | null;
  data_medicao: string | null;
  // Coluna "Engenharia" do Status do Fluxo (2026-10-05) — 4º campo independente,
  // mesmo padrão de status_proc_obra/status_medicao (2 estados, sem "dispensado").
  status_proc_engenharia: StatusFluxo;
  resp_proc_engenharia: string | null;
  data_proc_engenharia: string | null;
  uploaded_by: string | null;
  created_at: string;
  // alerta
  alerta_mensagem: string | null;
  alerta_ativo: boolean;
  // anexo complementar
  anexo_complementar_path: string | null;
  anexo_complementar_nome: string | null;
  anexo_complementar_por: string | null;
  anexo_complementar_em: string | null;
  arquivo_final_path: string | null;
  // pagamento — calculado por gatilho a partir de pagamentos_nf (soma dos pagamentos x valor_bruto),
  // nunca escrito direto. Suporta parcelamento/juros (uma nota pode ter vários pagamentos). O
  // detalhe de cada pagamento é buscado à parte quando necessário (ver ComprovantePagamentoModal),
  // não vem embutido no select padrão da NF.
  status_pagamento: StatusPagamento;
  // soft delete
  deleted_at: string | null;
  deleted_by: string | null;
  // cancelada — documento fiscal cancelado pelo emissor (diferente de excluída/Lixeira: continua
  // visível na lista, só marcada com destaque forte e fora do fluxo normal de processamento).
  cancelada: boolean;
  cancelada_em: string | null;
  // Data do último recebimento do material registrado (marca informativa, não entra no processamento). Gravada só pelo gatilho do banco
  // a partir da auditoria 'recebimento_material'; ausente enquanto a migration 20261103200000 não foi aplicada.
  recebimento_em?: string | null;
  // Marcas escolhidas na Fila da Qive ao confirmar (2026-11-12): cartão corporativo (selo CORP) e Paytrack. Ausentes enquanto a
  // migration 20261112130000 não foi aplicada.
  cartao_corporativo?: boolean | null;
  paytrack?: boolean | null;
  cancelada_por: string | null;
  // dispensada — documento fiscal válido (ex: fatura de locação/comodato, CFOP na lista de
  // src/lib/utils/cfopDispensavel.ts) que não precisa do fluxo normal de processamento, só ficar
  // arquivado na pasta da obra pra registro. Diferente de cancelada: o documento não foi
  // invalidado pelo emissor, só não se aplica o fluxo obra/escritório/medição a ele.
  dispensada: boolean;
  dispensada_em: string | null;
  dispensada_por: string | null;
  // CFOP(s) distintos dos itens da nota, só quando a origem é XML (NF-e) — null pra notas vindas
  // de PDF/imagem ou NFS-e (sem esse campo no schema). Só informativo/auditoria.
  cfop: string | null;
  // revisão
  motivo_revisao: string | null;
  // Qive auto-registro (CNO garantido ou 3+ palavras-chave) — ninguém confirmou esta NF, ver
  // registrar_nf_qive_automatica (supabase/migrations/20260722190000_qive_auto_registro.sql).
  qive_auto_registrada: boolean;
  // Dado salarial/pessoal — RLS já restringe leitura/escrita a Proprietário (ver
  // 20260831100000_confidencial_notas_fiscais.sql); campo opcional aqui porque nem todo SELECT
  // de NF pede essa coluna, então nem sempre vem preenchida no objeto.
  confidencial?: boolean;
  // joined
  uploader?: { nome: string };
  resp_obra_profile?: { nome: string };
  resp_escritorio_profile?: { nome: string };
  resp_medicao_profile?: { nome: string };
  resp_engenharia_profile?: { nome: string };
  cancelada_por_profile?: { nome: string };
  dispensada_por_profile?: { nome: string };
  obra?: { nome: string; codigo: string; slug: string; exige_engenharia?: boolean };
  // Contagem de observações via embed PostgREST `observacoes(count)` → [{ count: N }].
  observacoes?: { count: number }[];
}

export interface Observacao {
  id: string;
  nf_id: string;
  user_id: string;
  texto: string;
  created_at: string;
  updated_at?: string | null;
  profiles?: { nome: string };
  /** Ids das pessoas mencionadas com @nome (migration 20261109130000). */
  mencionados?: string[];
}

export interface AuditoriaItem {
  id: string;
  nf_id: string;
  user_id: string | null;
  acao: string;
  campo_alterado: string | null;
  valor_anterior: string | null;
  valor_novo: string | null;
  justificativa: string | null;
  created_at: string;
  profiles?: { nome: string };
}

export interface ItemNF {
  descricao: string;
  quantidade: number;
  valor_unitario: number;
}

export interface DadosExtraidos {
  numero_nf: string;
  chave_de_acesso_nf: string;
  razao_social: string;
  cnpj: string;
  data_emissao: string;
  // Data de vencimento/pagamento (fatura/duplicata da NF-e, ou lida de boleto/fatura avulsa) —
  // '' quando o documento não tem vencimento (ex: cupom fiscal) ou não foi encontrado.
  data_vencimento: string;
  valor_bruto: string;
  valor_liquido: string;
  itens: ItemNF[];
  status_extracao: StatusExtracao;
  motivo_revisao?: string;
  // CFOP(s) distintos lidos do XML (só extractFromXml preenche — PDF/imagem/NFS-e deixam
  // undefined) — ver src/lib/utils/cfopDispensavel.ts.
  cfop?: string | null;
  // Interno da leitura: número lido da imagem e ainda não confirmado (ver lib/extracao/nomeDoArquivo.ts).
  // Não sai da rota extract-nf.
  numero_lido_imagem?: string;
}

export interface FiltrosNF {
  // Busca única (NF, razão social OU CNPJ, com OR — ver aplicarFiltrosNotas) usada pela barra de
  // busca sempre visível na tela da obra. numero_nf/razao_social/cnpj abaixo continuam existindo
  // separados porque a rota /api/perguntar-nf (IA) já chega com o campo classificado (sabe que é
  // "número da nota" vs "nome da empresa") e precisa de AND entre eles, não OR — dois usos
  // legítimos e diferentes do mesmo tipo, não duplicação.
  busca: string;
  numero_nf: string;
  razao_social: string;
  cnpj: string;
  status_proc_obra: '' | StatusFluxo;
  status_proc_escritorio: '' | StatusEscritorio;
  responsavel_escritorio: '' | ResponsavelEscritorio;
  status_medicao: '' | StatusFluxo;
  status_proc_engenharia: '' | StatusFluxo;
  uploaded_by: string;
  // Marca informativa de material recebido: '' = todas, 'recebido' = com recebimento registrado, 'nao_recebido' = sem.
  recebimento: '' | 'recebido' | 'nao_recebido';
  // Vencimento (folha de filtros do celular, 2026-11-05): vencidas, vencendo nos próximos 7 dias ou sem data. Opcional para
  // não obrigar as outras telas que montam FiltrosNF; o dia de referência é o de Brasília (ver aplicarFiltrosNotas).
  vencimento?: '' | 'vencidas' | 'proximos_7' | 'sem_data';
  data_upload_ini: string;
  data_upload_fim: string;
  data_emissao_ini: string;
  data_emissao_fim: string;
  // Valor bruto (busca que entende frase, 2026-11-10): "R$ 5.000", "entre 1000 e 2000". Número com 2 casas ("5000.00") ou vazio.
  // Opcional pelo mesmo motivo do vencimento.
  valor_min?: string;
  valor_max?: string;
  // Termos de busca que viraram etiquetas, um por linha (2026-11-27, ver lib/utils/termosBusca.ts). Com eles, `busca` é só o que
  // ainda está sendo digitado.
  termos?: string;
}

// Permissões efetivas do usuário (perfil base + overrides)
export interface Permissoes extends Omit<PerfilPermissao, 'id' | 'nome' | 'created_at'> {}

export interface LogErro {
  id: string;
  user_id: string | null;
  contexto: string;
  mensagem: string;
  detalhes: Record<string, unknown> | null;
  rota: string | null;
  created_at: string;
  deleted_at?: string | null;
  deleted_by?: string | null;
  profiles?: { nome: string; email: string } | null;
}
