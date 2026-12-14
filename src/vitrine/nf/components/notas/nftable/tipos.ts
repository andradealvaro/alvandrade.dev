import type React from 'react';
import type { NotaFiscal, Permissoes, ResponsavelEscritorio } from '@/vitrine/nf/types';
import type { CampoOrdenavel, OrdenacaoNF } from '@/vitrine/nf/lib/notasQuery';
import type { ColunaId } from '@/vitrine/nf/lib/utils/colunasTabela';
// Vitrine: sem Supabase; só o que o cartão lê do usuário logado.
type User = { id: string };

export type CampoStatus = 'status_proc_obra' | 'status_proc_escritorio' | 'status_medicao' | 'status_proc_engenharia';

export const STATUS_LABELS: Record<CampoStatus, string> = {
  status_proc_obra: 'Proc. Adm. de Obras',
  status_proc_escritorio: 'Proc. Escritório',
  status_medicao: 'Medição',
  status_proc_engenharia: 'Engenharia',
};

export interface Props {
  notas: NotaFiscal[];
  /** Tela medida pela página: monta só os cartões (celular) ou só a tabela (computador). null = ainda não medida, monta os dois. */
  tela?: 'celular' | 'computador' | null;
  permissoes: Permissoes | null;
  podeAnexar: boolean;
  obraNome: string;
  obraId: string;
  // Preferência pessoal de colunas ocultas (ver src/lib/utils/colunasTabela.ts) — o estado mora no
  // componente pai (obras/[slug]/page.tsx), não aqui: o botão "Colunas" vive na barra de
  // ferramentas ao lado de "Colaboradores", fora da tabela (pedido do usuário 2026-08-14).
  colunasOcultas: Set<ColunaId>;
  /** Esconde colunas que não cabem na largura (menu Colunas); desligado = mostra todas as marcadas. */
  ajusteAuto?: boolean;
  /** Avisa a página quais colunas foram escondidas por falta de espaço (pro menu Colunas). */
  onColunasAuto?: (ids: ColunaId[]) => void;
  // true = gravou (a célula mostra o "salvo"); false = não gravou (o aviso já saiu na tela).
  onInlineEdit: (nfId: string, campo: keyof NotaFiscal, valorNovo: string, valorAnterior: string) => Promise<boolean>;
  onStatusClick: (nf: NotaFiscal, campo: CampoStatus) => void;
  /** Gesto de deslizar no cartão do celular: abre a folha que pergunta qual etapa aprovar (se houver mais de uma) e o que está presente na nota (CNO/endereço). Nunca aprova direto. */
  onAprovarRapido?: (nf: NotaFiscal, etapas: CampoStatus[]) => void;
  onDesfazer: (nf: NotaFiscal, campo: string, valorAnterior: string) => void;
  onReclassificarEscritorio: (nf: NotaFiscal, novo: ResponsavelEscritorio) => void;
  onObservacoes: (nf: NotaFiscal) => void;
  onHistorico: (nf: NotaFiscal) => void;
  onAlerta: (nf: NotaFiscal) => void;
  onAnexar: (nf: NotaFiscal) => void;
  onRevisar: (nf: NotaFiscal) => void;
  onConfirmarRevisao: (nf: NotaFiscal) => void;
  /** Data de emissão suspeita: grava a data corrigida (string aaaa-mm-dd) ou, com null, confirma a data lida. Devolve true se gravou. Sem isto o cartão mostra só os botões de sempre. */
  onResolverData?: (nf: NotaFiscal, novaData: string | null) => Promise<boolean>;
  onExcluir: (nf: NotaFiscal) => void;
  onCancelar: (nf: NotaFiscal) => void;
  onDispensar: (nf: NotaFiscal) => void;
  onMover: (nf: NotaFiscal) => void;
  // Marca em lote as NFs elegíveis (já filtradas por permissão/estado) como "realizado" num campo.
  // comoEnviada: só no lote de "Adm. de Obras" (checklist obrigatório, respondido uma vez para todas as notas do lote).
  onBulkStatus: (nfIds: string[], campo: CampoStatus, comoEnviada?: string) => Promise<void>;
  // Edição em massa (2026-11-10): mudar o responsável do escritório, mover de obra e excluir várias notas de uma vez. Opcionais: a
  // Central de Notas não passa, e sem elas a barra de seleção não mostra o botão correspondente.
  onBulkReclassificar?: (nfIds: string[], novo: ResponsavelEscritorio) => Promise<void>;
  onBulkMover?: (nfIds: string[]) => void;
  onBulkExcluir?: (nfIds: string[]) => void;
  // Obras de Empreitada Global não têm etapa de Medição — some da tabela inteira quando true.
  // Não se aplica à Central de Notas (mistura obras de formatos diferentes na mesma tabela).
  ocultarMedicao?: boolean;
  // "Ocultar processadas" ligado (tela da obra): muda só a mensagem de lista vazia.
  processadasOcultas?: boolean;
  // Animação do marcador: linhas que estão saindo (vão ser escondidas) e linhas que acabam de voltar.
  idsSaindo?: Set<string>;
  idsEntrando?: Set<string>;
  // Notas que acabaram de mudar (aprovadas, desfeitas): ganham um realce que some sozinho.
  idsDestaque?: Set<string>;
  // Celular: cartões aprovados pelo gesto que não pertencem mais à visão escolhida (deslizam para fora e o espaço se fecha).
  idsRecolhendo?: Set<string>;
  // Celular: o que mostrar com a lista vazia (texto da visão escolhida) e o que vai depois do último cartão ("Ver mais").
  vazioCelular?: React.ReactNode;
  rodapeCelular?: React.ReactNode;
  // Coluna "Engenharia" do Status do Fluxo (2026-10-05) — ao contrário de ocultarMedicao, a coluna
  // NUNCA some (ela é a mesma pra toda obra): quando a exigência não se aplica (interruptor global
  // em _engenharia_config desligado OU esta obra não tem exige_engenharia), a célula fica cinza/
  // não-clicável em vez de desaparecer — deixa claro que o campo existe mas não é exigido aqui,
  // sem fabricar um "realizado" que nunca aconteceu.
  engenhariaAtiva?: boolean;
  // Id da NF a realçar e rolar até a vista (vinda da Central via ?nf=<id>). Opcional.
  destacarId?: string | null;
  // Ordenação por coluna (clique no cabeçalho) — null usa a ordem padrão (alerta > revisão > recente).
  ordenacao?: OrdenacaoNF | null;
  onSortChange?: (campo: CampoOrdenavel) => void;
}

export interface ContextoLinha {
  alternarNomeExpandido: (id: string) => void;
  alternarVisto: (nfId: string) => void;
  colunasOcultas: Set<ColunaId>;
  engenhariaAtiva: Props['engenhariaAtiva'];
  handleDownload: (nf: NotaFiscal) => void;
  handleDownloadXmlOriginal: (nf: NotaFiscal) => void;
  handleCompartilhar: (nf: NotaFiscal) => void;
  handleViewOnline: (nf: NotaFiscal) => void;
  larguraRazao: number;
  ocultarMedicao: boolean;
  onAlerta: Props['onAlerta'];
  onAnexar: Props['onAnexar'];
  onCancelar: Props['onCancelar'];
  onConfirmarRevisao: Props['onConfirmarRevisao'];
  onResolverData: Props['onResolverData'];
  onDesfazer: Props['onDesfazer'];
  onDispensar: Props['onDispensar'];
  onExcluir: Props['onExcluir'];
  onHistorico: Props['onHistorico'];
  onInlineEdit: Props['onInlineEdit'];
  onMover: Props['onMover'];
  onObservacoes: Props['onObservacoes'];
  onReclassificarEscritorio: Props['onReclassificarEscritorio'];
  onRevisar: Props['onRevisar'];
  onStatusClick: Props['onStatusClick'];
  onAprovarRapido: Props['onAprovarRapido'];
  permissoes: Props['permissoes'];
  podeAnexar: Props['podeAnexar'];
  podeBaixar: boolean;
  podeDesfazerCampo: (respId: string | null) => boolean;
  podeSelecionar: boolean;
  prefetchDanfe: (nf: NotaFiscal) => void;
  setMenuCtx: (v: { nf: NotaFiscal; x: number; y: number } | null) => void;
  /** Clique na linha (fora de botões e campos) põe o foco do teclado nela: é a "linha selecionada" do Espaço para espiar. */
  focarLinha?: (id: string) => void;
  toggleOne: (id: string) => void;
  user: User | null;
}
