// Obras fictícias da vitrine. Nenhum nome, cliente ou número vem do sistema real.

export interface ObraDemo {
  codigo: string;
  nome: string;
  cliente: string;
  pendentes: number;
  alertas: number;
  favorita?: boolean;
  padrao?: boolean;
}

export const OBRAS_DEMO: ObraDemo[] = [
  { codigo: 'QZA1', nome: 'Ampliação Docas Galpão 2', cliente: 'Logística Exemplo S.A.', pendentes: 4, alertas: 0 },
  { codigo: 'QZB3', nome: 'CD Vale Verde', cliente: 'Logística Exemplo S.A.', pendentes: 9, alertas: 0, favorita: true },
  { codigo: 'QZH6', nome: 'Centro de Distribuição Norte', cliente: 'Logística Exemplo S.A.', pendentes: 12, alertas: 1, favorita: true, padrao: true },
  { codigo: 'QZC2', nome: 'Estação de Entrega Leste', cliente: 'Logística Exemplo S.A.', pendentes: 7, alertas: 1 },
  { codigo: 'QZD5', nome: 'Galpão Serra Azul', cliente: 'Armazéns Modelo Ltda', pendentes: 0, alertas: 0 },
  { codigo: 'QZE1', nome: 'Manutenção Predial Sul', cliente: 'Armazéns Modelo Ltda', pendentes: 2, alertas: 0 },
  { codigo: 'QZF4', nome: 'Reforma Escritório Centro', cliente: 'Cliente Fictício Ltda', pendentes: 0, alertas: 0 },
  { codigo: 'QZG2', nome: 'Retrofit Mezanino Bloco C', cliente: 'Armazéns Modelo Ltda', pendentes: 0, alertas: 0 },
];

export const TOTAL_PENDENTES = OBRAS_DEMO.reduce((s, o) => s + o.pendentes, 0);
export const TOTAL_ALERTAS = OBRAS_DEMO.reduce((s, o) => s + o.alertas, 0);
export const OBRAS_EM_DIA = OBRAS_DEMO.filter(o => o.pendentes === 0 && o.alertas === 0).length;

/** Mesma regra do Início do celular: obras com pendência ou alerta, mais urgentes primeiro. */
export const OBRAS_COM_PENDENCIA = OBRAS_DEMO
  .filter(o => o.pendentes > 0 || o.alertas > 0)
  .sort((a, b) => b.pendentes - a.pendentes);

/** Saudação e data no horário de Brasília, como no Início do sistema. */
export function saudacaoAgora(agora = new Date()): { saudacao: string; data: string } {
  const hora = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }).format(agora));
  const saudacao = hora >= 5 && hora < 12 ? 'Bom dia' : hora >= 12 && hora < 18 ? 'Boa tarde' : 'Boa noite';
  const data = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }).format(agora);
  return { saudacao, data: data.charAt(0).toUpperCase() + data.slice(1) };
}
