import {
  calendarioPadrao,
  calendarioCorridos,
  type ConfiguracaoMetrica,
  type ConfiguracaoSla,
  type Modal,
  type CalendarioOperacional,
  type UnidadePrazo,
} from '../types/metricas'

// Verde até o limite verde.
// Amarelo até o SLA.
// Acima do SLA: vermelho.
// O limite laranja fica igual ao SLA para não criar uma faixa laranja.
function criarFaixas(
  verde: number,
  sla: number,
) {
  return {
    verdeAteHoras: verde,
    atencaoAteHoras: sla,
    alertaAteHoras: sla,
  }
}

function criarSla(
  aereo: [number, number],
  maritimo: [number, number],
  rodoviario: [number, number],
): ConfiguracaoSla {
  return {
    'Aéreo': criarFaixas(...aereo),
    'Marítimo': criarFaixas(...maritimo),
    'Rodoviário': criarFaixas(...rodoviario),
  }
}

function criarCalendarios(
  aereo: CalendarioOperacional,
  maritimo: CalendarioOperacional,
  rodoviario: CalendarioOperacional,
): Record<Modal, CalendarioOperacional> {
  return {
    'Aéreo': aereo,
    'Marítimo': maritimo,
    'Rodoviário': rodoviario,
  }
}

function criarUnidades(
  aereo: UnidadePrazo,
  maritimo: UnidadePrazo,
  rodoviario: UnidadePrazo,
): Record<Modal, UnidadePrazo> {
  return {
    'Aéreo': aereo,
    'Marítimo': maritimo,
    'Rodoviário': rodoviario,
  }
}

export const mockMetricas: ConfiguracaoMetrica[] = [
  {
    id: 0,
    titulo: 'DISPONIBILIDADE X PICK UP',

    dataInicio: 'data_disponibilidade',
    dataFim: 'data_efetiva_coleta',

    slaPorModal: criarSla(
      [38.4, 48],
      [76.8, 96],
      [38.4, 48],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'AGENTE',
    divisao: 'PRÉ ALERTA',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa:
      'Disponibilidade da carga confirmada registrada até a coleta efetivada pelo agente (Pick Up).',

    descricaoInicio:
      'Disponibilidade da carga confirmada registrada.',

    descricaoFim:
      'Pick up realizado (coleta efetivada pelo agente) registrado.',

    observacao:
      'SLA Aéreo/Rodoviário: 48h (2 dias úteis) | Marítimo: 96h (4 dias úteis).',
  },
  {
    id: 1,
    titulo: 'CONTROLE DE APROVAÇÃO DE CÓPIA DE DOCUMENTOS',

    dataInicio: 'data_recebimento_documentos',
    dataFim: 'data_aprovacao_documentos',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'GER - PRÉ',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa:
      'Recebimento dos documentos (draft/originais) registrado.',

    descricaoInicio:
      'Recebimento dos documentos (draft/originais) registrado.',

    descricaoFim:
      'Aprovação dos documentos pelo PIBERNAT registrada.',

    observacao: '',
  },

  {
    id: 2,
    titulo: 'CONTROLE DE APROVAÇÃO DRAFT BL',

    dataInicio: 'data_recebimento_draft_conhecimento',
    dataFim: 'data_aprovacao_draft_conhecimento',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'GER - PRÉ',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Recebimento do draft do conhecimento registrado.',

    descricaoFim:
      'Aprovação do draft registrada.',

    observacao: '',
  },

  {
    id: 3,
    titulo: 'EMBARQUE X RECEBIMENTO CONHECIMENTO ORIGINAL',

    dataInicio: 'data_atd',
    dataFim: 'data_recebimento_conhecimento_original',

    slaPorModal: criarSla(
      [19.2, 24],
      [134.4, 168],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioCorridos,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias corridos',
      'dias úteis',
    ),

    ofensor: 'AGENTE',
    divisao: '',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Data efetiva de embarque (ATD) registrada.',

    descricaoFim:
      'Recebimento do conhecimento original (BL/AWB) registrado.',

    observacao: '',
  },

  {
    id: 4,
    titulo: 'RECEBIMENTO CONHECIMENTO ORIGINAL X PROTOCOLO LI',

    dataInicio: 'data_recebimento_conhecimento_original',
    dataFim: 'data_protocolo_li',

    slaPorModal: criarSla(
      [38.4, 48],
      [57.6, 72],
      [38.4, 48],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'DESPACHO',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Recebimento do conhecimento original registrado.',

    descricaoFim:
      'Protocolo da LI no Siscomex registrado.',

    observacao: '',
  },

  {
    id: 5,
    titulo: 'ENVIO ID X EMISSÃO LI',

    dataInicio: 'data_envio_id',
    dataFim: 'data_emissao_li',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'DESPACHO',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Envio da instrução de ID pelo cliente registrado.',

    descricaoFim:
      'Emissão da LI registrada.',

    observacao: '',
  },

  {
    id: 6,
    titulo: 'EMISSÃO LI X PGTO GRU',

    dataInicio: 'data_emissao_li',
    dataFim: 'data_pagamento_gru',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'DESPACHO',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Emissão da LI registrada.',

    descricaoFim:
      'Pagamento da GRU registrado.',

    observacao: '',
  },

  {
    id: 7,
    titulo: 'PGTO GRU X PROTOCOLO',

    dataInicio: 'data_pagamento_gru',
    dataFim: 'data_protocolo_li',

    slaPorModal: criarSla(
      [19.2, 24],
      [19.2, 24],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'DESPACHO',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Pagamento da GRU registrado.',

    descricaoFim:
      'Protocolo da LI no Siscomex registrado.',

    observacao:
      'Protocolo imediato ao pagamento.',
  },

  {
    id: 8,
    titulo: 'PROTOCOLO X DEFERIMENTO LI',

    dataInicio: 'data_protocolo_li',
    dataFim: 'data_deferimento_li',

    slaPorModal: criarSla(
      [153.6, 192],
      [153.6, 192],
      [153.6, 192],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioCorridos,
      calendarioCorridos,
      calendarioCorridos,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias corridos',
      'dias corridos',
      'dias corridos',
    ),

    ofensor: 'PIBERNAT / ÓRGÃO',
    divisao: 'DESPACHO',
    auditoria: '-',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: '',

    descricaoInicio:
      'Protocolo da LI registrado.',

    descricaoFim:
      'Deferimento da LI pelo órgão registrado.',

    observacao:
      'Média de deferimento: ANVISA 7 dias; MAPA 30 dias; ANVISA PROC. 1 - 6 dias.',
  },

  {
    id: 9,
    titulo: 'CONTROLE DE PREVISÃO DE DISPONIBILIDADE',

    dataInicio: 'data_recebimento_pedido',
    dataFim: 'data_previsao_disponibilidade',

    slaPorModal: criarSla(
      [48, 72],
      [48, 72],
      [48, 72],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'EXPORTADOR / AGENTE',
    divisao: 'PRONTIDÃO',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Pedidos com Data da Solicitação preenchida aguardando Previsão de Disponibilidade da Carga.',
    descricaoInicio: 'Data da Solicitação registrada.',
    descricaoFim: 'Previsão de Disponibilidade da Carga preenchida.',
    observacao: 'SLA de 72h (3 dias úteis).',
  },

  {
    id: 10,
    titulo: 'CONTROLE DE PRONTIDÃO DE CARGA',

    dataInicio: 'data_previsao_disponibilidade',
    dataFim: 'data_disponibilidade',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'EXPORTADOR / AGENTE',
    divisao: 'PRÉ ALERTA',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Processos com Previsão de Disponibilidade da Carga aguardando Carga disponível na origem.',
    descricaoInicio: 'Previsão de Disponibilidade da Carga registrada.',
    descricaoFim: 'Carga disponível na origem confirmada.',
    observacao: 'SLA padrão (24h Aéreo/Rodoviário; 48h Marítimo em dias úteis).',
  },

  {
    id: 11,
    titulo: 'CONTROLE DE RECEBIMENTO DE PROFORMA',

    dataInicio: 'data_recebimento_pedido',
    dataFim: 'data_recebimento_proforma',

    slaPorModal: criarSla(
      [24, 48],
      [24, 48],
      [24, 48],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'EXPORTADOR / PRONTIDÃO',
    divisao: 'PRONTIDÃO',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar recebimento da Proforma após a Data da Solicitação (exclui quando Análise de Proforma = Fornecedor recusou-se a enviar).',
    descricaoInicio: 'Data da Solicitação registrada.',
    descricaoFim: 'Recebimento de Proforma registrado.',
    observacao: 'Exclui processos em que Análise de Proforma = "Fornecedor recusou-se a enviar". SLA: 48h (2 dias úteis).',
  },

  {
    id: 12,
    titulo: 'CONTROLE DE CONFERÊNCIA DE PROFORMA',

    dataInicio: 'data_recebimento_proforma',
    dataFim: 'data_conferencia_proforma',

    slaPorModal: criarSla(
      [12, 24],
      [12, 24],
      [12, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PRONTIDÃO',
    divisao: 'PRONTIDÃO',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar conferência da Proforma após o Recebimento de Proforma (exclui quando Análise de Proforma = Fornecedor recusou-se a enviar).',
    descricaoInicio: 'Recebimento de Proforma registrado.',
    descricaoFim: 'Conferência de Proforma registrada.',
    observacao: 'Exclui processos em que Análise de Proforma = "Fornecedor recusou-se a enviar". SLA: 24h (1 dia útil).',
  },

  {
    id: 13,
    titulo: 'CONTROLE DE BOOKING',

    dataInicio: 'data_disponibilidade',
    dataFim: 'data_confirmacao_booking',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'AGENTE',
    divisao: 'PRÉ ALERTA',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar confirmação de Booking após a carga estar disponível na origem.',
    descricaoInicio: 'Carga disponível na origem confirmada.',
    descricaoFim: 'Data de Confirmação Booking registrada.',
    observacao: 'SLA padrão (24h Aéreo/Rodoviário; 48h Marítimo em dias úteis).',
  },

  {
    id: 14,
    titulo: 'CONTROLE DE RECEBIMENTO DE CÓPIA DE DOCUMENTOS',

    dataInicio: 'data_disponibilidade',
    dataFim: 'data_recebimento_copia_documentos',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'EXPORTADOR / AGENTE',
    divisao: 'PRÉ ALERTA',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar recebimento da cópia de documentos após disponibilidade da carga na origem.',
    descricaoInicio: 'Carga disponível na origem confirmada.',
    descricaoFim: 'Recebimento de Cópia de Documentos registrado.',
    observacao: 'SLA padrão (24h Aéreo/Rodoviário; 48h Marítimo em dias úteis).',
  },

  {
    id: 15,
    titulo: 'CONTROLE DE RECEBIMENTO DRAFT BL',

    dataInicio: 'data_efetiva_coleta',
    dataFim: 'data_recebimento_draft_conhecimento',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'AGENTE',
    divisao: 'PRÉ ALERTA',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar recebimento do Draft BL após a coleta efetiva (Pick Up).',
    descricaoInicio: 'Data Efetiva de Coleta registrada.',
    descricaoFim: 'Recebimento Draft BL registrado.',
    observacao: 'SLA padrão (24h Aéreo/Rodoviário; 48h Marítimo em dias úteis).',
  },

  {
    id: 16,
    titulo: 'CONTROLE DE DATA EFETIVA DE EMBARQUE',

    dataInicio: 'data_etd',
    dataFim: 'data_atd',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'AGENTE',
    divisao: 'TRÂNSITO INTERNACIONAL',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar confirmação da Data Efetiva de Embarque a partir da Data Estimada de Embarque (ETD).',
    descricaoInicio: 'Data Estimada de Embarque (ETD) registrada.',
    descricaoFim: 'Data Efetiva de Embarque (ATD) registrada.',
    observacao: 'SLA padrão (24h Aéreo/Rodoviário; 48h Marítimo em dias úteis).',
  },

  {
    id: 17,
    titulo: 'CONTROLE DE ENVIO DE INSTRUÇÃO DE DESEMBARAÇO',

    dataInicio: 'data_atd',
    dataFim: 'data_envio_id',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioPadrao,
      calendarioPadrao,
      calendarioPadrao,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias úteis',
      'dias úteis',
      'dias úteis',
    ),

    ofensor: 'PIBERNAT',
    divisao: 'TRÂNSITO INTERNACIONAL',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar envio da Instrução de Desembaraço após a Data Efetiva de Embarque.',
    descricaoInicio: 'Data Efetiva de Embarque (ATD) registrada.',
    descricaoFim: 'Envio de Instrução de Desembaraço registrado.',
    observacao: 'SLA padrão (24h Aéreo/Rodoviário; 48h Marítimo em dias úteis).',
  },

  {
    id: 18,
    titulo: 'CONTROLE DE CHEGADA DA CARGA',

    dataInicio: 'data_eta',
    dataFim: 'data_chegada_ata',

    slaPorModal: criarSla(
      [19.2, 24],
      [38.4, 48],
      [19.2, 24],
    ),

    calendarioPorModal: criarCalendarios(
      calendarioCorridos,
      calendarioCorridos,
      calendarioCorridos,
    ),

    unidadePrazoPorModal: criarUnidades(
      'dias corridos',
      'dias corridos',
      'dias corridos',
    ),

    ofensor: 'AGENTE',
    divisao: 'TRÂNSITO INTERNACIONAL',
    auditoria: 'Ok',
    grafico: 'BARRA',
    origemSla: 'Original',

    justificativa: 'Acompanhar confirmação da Data de Chegada da Carga a partir da Data Estimada de Chegada (ETA).',
    descricaoInicio: 'Data Estimada de Chegada (ETA) registrada.',
    descricaoFim: 'Data de Chegada da Carga (ATA) registrada.',
    observacao: 'SLA padrão em dias corridos (24h Aéreo/Rodoviário; 48h Marítimo).',
  },
]
