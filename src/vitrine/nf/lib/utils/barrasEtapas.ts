import { ymdBrasilia } from '@/vitrine/nf/lib/utils/dataSuspeita';
import type { EstadoEtapa, EtapaTrilho } from '@/vitrine/nf/lib/utils/obraCelular';

// Cartão da nota com as etapas à vista (Figma "Propostas v2.26", cartão com barras): cada etapa é uma barra colorida com o nome e, embaixo,
// quem aprovou e quando (ou o que falta). Aqui ficam as regras de cor e de texto, testadas; o desenho está em TrilhoEtapas.tsx.

/** Cor da barra: aprovada, etapa atual (azul), ainda não chegou, atual com alerta (âmbar), atual vencida (vermelho), não se aplica. */
export type TomBarra = 'feita' | 'atual' | 'pendente' | 'alerta' | 'vencida' | 'fora';

/** Só a etapa ATUAL muda de cor por alerta ou vencimento; vencida ganha de alerta (é o mais urgente). */
export function tomDaBarra(estado: EstadoEtapa, situacao: { alerta: boolean; vencida: boolean }): TomBarra {
  if (estado === 'feita') return 'feita';
  if (estado === 'pendente') return 'pendente';
  if (estado === 'fora') return 'fora';
  return situacao.vencida ? 'vencida' : situacao.alerta ? 'alerta' : 'atual';
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "12 nov" (no dia de Brasília); vazio se a data não existe ou é inválida. */
export function diaMes(iso: string | null | undefined): string {
  if (!iso) return '';
  const ymd = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : ymdBrasilia(iso);
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(ymd ?? '');
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return '';
  return `${Number(m[2])} ${MESES[Number(m[1]) - 1]}`;
}

/** Dias inteiros desde que a nota entrou no sistema (0 = hoje; data inválida ou futura = 0). */
export function diasParada(createdAt: string, agoraMs: number): number {
  const t = Date.parse(createdAt);
  return Number.isNaN(t) ? 0 : Math.max(0, Math.floor((agoraMs - t) / 86400000));
}

export interface ApoioEntrada {
  etapa: EtapaTrilho;
  /** A etapa que vem antes dela na barra (para "Depois da obra"). */
  anterior: EtapaTrilho | null;
  responsavel?: string | null;
  data?: string | null;
  /** Quem a etapa espera ("Suprimentos", "Contratos"...). */
  aguardando: string;
  tom: TomBarra;
  alertaMensagem?: string | null;
  /** Dias desde que a nota entrou (só usado na etapa atual vencida). */
  diasParada: number;
}

const MAX_ALERTA = 26;

/** A linha de baixo da barra. */
export function apoioDaBarra(e: ApoioEntrada): string {
  switch (e.tom) {
    case 'feita': {
      const quem = (e.responsavel ?? '').trim().split(/\s+/)[0];
      const quando = diaMes(e.data);
      return [quem, quando].filter(Boolean).join(' · ') || 'Aprovada';
    }
    case 'fora': return 'Não se aplica';
    case 'pendente': return e.anterior ? (e.anterior.campo === 'status_proc_obra' ? 'Depois da obra' : `Depois de ${e.anterior.rotulo}`) : 'Ainda não chegou';
    case 'vencida': return e.diasParada > 0 ? `Parada há ${e.diasParada} d` : 'Vencida';
    case 'alerta': {
      const msg = (e.alertaMensagem ?? '').trim().replace(/\s+/g, ' ');
      if (!msg) return 'Com alerta';
      return `Alerta: ${msg.length > MAX_ALERTA ? `${msg.slice(0, MAX_ALERTA - 1)}…` : msg}`;
    }
    default: return e.etapa.campo === 'status_proc_obra' ? 'Aguardando a obra' : `Aguardando ${e.aguardando}`;
  }
}
