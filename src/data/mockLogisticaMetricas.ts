
import type {
  ConfiguracaoMetrica,
  FaixasSlaHoras,
  ConfiguracaoSla,
  CalendarioOperacional,
  UnidadePrazo,
} from '../types/metricas'

import { calendarioPadrao, calendarioCorridos } from '../types/metricas'

const criarFaixas = (verde: number, atencao: number): FaixasSlaHoras => ({
  verdeAteHoras: verde,
  atencaoAteHoras: atencao,
  alertaAteHoras: atencao,
})

const criarSla = (
  aereo: FaixasSlaHoras,
  maritimo: FaixasSlaHoras,
  rodoviario: FaixasSlaHoras,
): ConfiguracaoSla => ({
  Aéreo: aereo,
  Marítimo: maritimo,
  Rodoviário: rodoviario,
})

const criarCalendarios = (
  aereo: CalendarioOperacional,
  maritimo: CalendarioOperacional,
  rodoviario: CalendarioOperacional,
) => ({
  Aéreo: aereo,
  Marítimo: maritimo,
  Rodoviário: rodoviario,
})

const criarUnidades = (
  aereo: UnidadePrazo,
  maritimo: UnidadePrazo,
  rodoviario: UnidadePrazo,
) => ({
  Aéreo: aereo,
  Marítimo: maritimo,
  Rodoviário: rodoviario,
})

const corridos = criarCalendarios(calendarioCorridos, calendarioCorridos, calendarioCorridos)
const uteis = criarCalendarios(calendarioPadrao, calendarioPadrao, calendarioPadrao)

const unidadesCorridas = criarUnidades('dias corridos', 'dias corridos', 'dias corridos')
const unidadesUteis = criarUnidades('dias úteis', 'dias úteis', 'dias úteis')

export const mockLogisticaMetricas: ConfiguracaoMetrica[] = [
  {
    id: 1,
    titulo: 'EMBARQUE X CHEGADA (ROTA)',
    dataInicio: 'data_atd',
    dataFim: 'data_chegada_ata',
    slaPorModal: criarSla(criarFaixas(76.8, 96), criarFaixas(576, 720), criarFaixas(134.4, 168)),
    calendarioPorModal: corridos,
    unidadePrazoPorModal: unidadesCorridas,
    ofensor: 'AGENTE',
    divisao: 'GER - LOGÍSTICA',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Sugerido',
    justificativa: 'Tempo de trânsito internacional conforme modal e rota.',
    descricaoInicio: 'Data efetiva de embarque (ATD).',
    descricaoFim: 'Data efetiva de chegada (ATA).',
    observacao: 'Os prazos devem ser avaliados conforme a rota de transporte.',
  },
  {
    id: 2,
    titulo: 'CHEGADA X ENTREGA NA FÁBRICA (SEM LI)',
    dataInicio: 'data_chegada_ata',
    dataFim: 'data_entrega_fabrica',
    slaPorModal: criarSla(criarFaixas(134.4, 168), criarFaixas(192, 240), criarFaixas(134.4, 168)),
    calendarioPorModal: uteis,
    unidadePrazoPorModal: unidadesUteis,
    ofensor: 'PIBERNAT / TRANSPORTADOR',
    divisao: 'GER - PÓS',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',
    justificativa: 'Prazo entre a chegada da carga e a entrega na fábrica sem LI.',
    descricaoInicio: 'Data de chegada da carga (ATA).',
    descricaoFim: 'Data de entrega na fábrica.',
    observacao: 'SLA: aéreo 7 dias úteis, marítimo 10 dias úteis e rodoviário 7 dias úteis.',
  },
  {
    id: 3,
    titulo: 'CHEGADA X ENTREGA NA FÁBRICA (COM LI)',
    dataInicio: 'data_chegada_ata',
    dataFim: 'data_entrega_fabrica',
    slaPorModal: criarSla(criarFaixas(249.6, 312), criarFaixas(230.4, 288), criarFaixas(249.6, 312)),
    calendarioPorModal: uteis,
    unidadePrazoPorModal: unidadesUteis,
    ofensor: 'PIBERNAT / TRANSPORTADOR',
    divisao: 'GER - PÓS',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',
    justificativa: 'Prazo entre a chegada da carga e a entrega na fábrica com LI.',
    descricaoInicio: 'Data de chegada da carga (ATA).',
    descricaoFim: 'Data de entrega na fábrica.',
    observacao: 'SLA: aéreo 13 dias úteis, marítimo 12 dias úteis e rodoviário 13 dias úteis.',
  },
  {
    id: 4,
    titulo: 'EMBARQUE X ENTREGA NA FÁBRICA (SEM LI / ROTA)',
    dataInicio: 'data_atd',
    dataFim: 'data_entrega_fabrica',
    slaPorModal: criarSla(criarFaixas(230.4, 288), criarFaixas(864, 1080), criarFaixas(268.8, 336)),
    calendarioPorModal: corridos,
    unidadePrazoPorModal: unidadesCorridas,
    ofensor: 'DIVERSOS',
    divisao: 'GER - LOGÍSTICA',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Sugerido',
    justificativa: 'Tempo total entre embarque e entrega na fábrica sem LI.',
    descricaoInicio: 'Data efetiva de embarque (ATD).',
    descricaoFim: 'Data de entrega na fábrica.',
    observacao: 'SLA total sugerido considerando trânsito internacional e etapa pós-chegada.',
  },
  {
    id: 5,
    titulo: 'EMBARQUE X ENTREGA NA FÁBRICA (COM LI / ROTA)',
    dataInicio: 'data_atd',
    dataFim: 'data_entrega_fabrica',
    slaPorModal: criarSla(criarFaixas(345.6, 432), criarFaixas(902.4, 1128), criarFaixas(384, 480)),
    calendarioPorModal: corridos,
    unidadePrazoPorModal: unidadesCorridas,
    ofensor: 'DIVERSOS',
    divisao: 'GER - LOGÍSTICA',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Sugerido',
    justificativa: 'Tempo total entre embarque e entrega na fábrica com LI.',
    descricaoInicio: 'Data efetiva de embarque (ATD).',
    descricaoFim: 'Data de entrega na fábrica.',
    observacao: 'SLA total sugerido considerando trânsito internacional e etapa pós-chegada com LI.',
  },
  {
    id: 6,
    titulo: 'EMISSÃO DA NF X FATURAMENTO',
    dataInicio: 'data_recebimento_danfe',
    dataFim: 'data_faturado',
    slaPorModal: criarSla(criarFaixas(134.4, 168), criarFaixas(134.4, 168), criarFaixas(134.4, 168)),
    calendarioPorModal: corridos,
    unidadePrazoPorModal: unidadesCorridas,
    ofensor: 'PIBERNAT',
    divisao: 'GER - PÓS',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',
    justificativa: 'Acompanhar o prazo entre o Recebimento da DANFe e o Faturamento.',
    descricaoInicio: 'Data do Recebimento DANFe registrada.',
    descricaoFim: 'Data em que o processo foi faturado.',
    observacao: 'SLA de 7 dias corridos (168h). Verde até 134,4h, amarelo até 168h e vermelho acima de 168h.',
  },
  {
    id: 7,
    titulo: 'CONTROLE DE RECEBIMENTO DE PROFORMA',
    dataInicio: 'data_recebimento_pedido',
    dataFim: 'data_recebimento_proforma',
    slaPorModal: criarSla(criarFaixas(0, 0), criarFaixas(0, 0), criarFaixas(0, 0)),
    calendarioPorModal: corridos,
    unidadePrazoPorModal: unidadesCorridas,
    ofensor: '-',
    divisao: '-',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',
    justificativa: 'Controlar o tempo entre a solicitação e o recebimento da Proforma.',
    descricaoInicio: 'Data da solicitação da Proforma.',
    descricaoFim: 'Data de recebimento da Proforma.',
    observacao: 'Excluir processos cuja análise de Proforma indique que o fornecedor recusou-se a enviar.',
    excluirQuando: processo => (processo.analise_proforma ?? '').trim().toUpperCase() === 'FORNECEDOR RECUSOU-SE A ENVIAR',
  },

{
  id: 8,
  titulo: 'CONTROLE DE CONFERÊNCIA DE PROFORMA',
  dataInicio: 'data_recebimento_proforma',
  dataFim: 'data_conferencia_proforma',
  slaPorModal: criarSla(
    criarFaixas(0, 0),
    criarFaixas(0, 0),
    criarFaixas(0, 0)
  ),
  calendarioPorModal: corridos,
  unidadePrazoPorModal: unidadesCorridas,
  ofensor: '-',
  divisao: '-',
  auditoria: '-',
  grafico: 'BARRA',
  origemSla: 'Original',
  justificativa: 'Controlar o tempo entre o recebimento e a conferência da Proforma.',
  descricaoInicio: 'Data de recebimento da Proforma.',
  descricaoFim: 'Data de conferência da Proforma.',
  observacao: 'Excluir processos cuja análise de Proforma indique que o fornecedor recusou-se a enviar.',
  excluirQuando: (processo) =>
    (processo.analise_proforma ?? '').trim().toUpperCase() ===
    'FORNECEDOR RECUSOU-SE A ENVIAR',
},

]
