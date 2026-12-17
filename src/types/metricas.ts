
import type { ProcessoImportacao } from './controle'

export type Modal = 'Aéreo' | 'Marítimo' | 'Rodoviário'

export type FaixasSlaHoras = {
  verdeAteHoras: number
  atencaoAteHoras: number
  alertaAteHoras: number
}

export type ConfiguracaoSla = Record<Modal, FaixasSlaHoras>

export type CalendarioOperacional = {
  nome: string
  diasConsiderados: number[]
  feriados: string[]
  feriadosAutomaticos?: boolean
}

export const calendarioPadrao: CalendarioOperacional = {
  feriadosAutomaticos: true,
  nome: 'Segunda a sexta - 24 horas por dia (feriados nacionais, estaduais e municipais de São Paulo)',
  diasConsiderados: [1, 2, 3, 4, 5],
  feriados: [
    '2026-01-01',
    '2026-02-16',
    '2026-02-17',
    '2026-04-03',
    '2026-04-21',
    '2026-05-01',
    '2026-06-04',
    '2026-09-07',
    '2026-10-12',
    '2026-11-02',
    '2026-11-15',
    '2026-11-20',
    '2026-12-25',
  ],
}

export const calendarioCorridos: CalendarioOperacional = {
  feriadosAutomaticos: false,
  nome: 'Todos os dias - calendário corrido',
  diasConsiderados: [0, 1, 2, 3, 4, 5, 6],
  feriados: [],
}

export type UnidadePrazo = 'dias úteis' | 'dias corridos'

export type ConfiguracaoMetrica = {
  id: number
  titulo: string
  dataInicio: keyof ProcessoImportacao
  dataFim: keyof ProcessoImportacao
  slaPorModal: ConfiguracaoSla
  calendarioPorModal: Record<Modal, CalendarioOperacional>
  unidadePrazoPorModal: Record<Modal, UnidadePrazo>
  ofensor: string
  divisao: string
  auditoria: string
  grafico: string
  origemSla: string
  justificativa: string
  descricaoInicio: string
  descricaoFim: string
  observacao: string
  excluirQuando?: (processo: ProcessoImportacao) => boolean
}
