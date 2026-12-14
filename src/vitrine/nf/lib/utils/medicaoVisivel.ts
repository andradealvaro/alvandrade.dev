// Chave única pra mostrar/esconder a etapa "Medição" (pedido do usuário 2026-10-26: "ocultar a coluna de medição e os
// contadores de medição em todas as telas, só visualmente, por enquanto").
//
// O DADO continua no banco e nas exportações, mas a Medição NÃO conta como pendência enquanto estiver escondida (2026-10-27):
// ninguém consegue marcá-la, então ela nunca zerava e inflava os cartões das obras, a aba "A processar", o valor pendente, a
// API do Portal e o resumo de vencimentos (ex.: Amazon DSP7 mostrava 292 pendentes e só 5 tinham algo a fazer).
//
// Pra voltar a mostrar E contar a Medição, troque pra true AQUI e também a função do banco public.medicao_conta_como_pendencia()
// (migration 20261027200000_medicao_nao_conta_como_pendencia.sql) pra true: as duas chaves andam juntas.
export const MEDICAO_VISIVEL = false;
