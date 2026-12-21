import {
  ClipboardCheck,
  BellRing,
  PlaneTakeoff,
  ShieldCheck,
  Truck,
  Receipt,
  Anchor,
} from 'lucide-react'
import { mockMetricas } from './mockMetricas'
import { mockDesembaracoMetricas } from './mockDesembaracoMetricas'
import { mockLogisticaMetricas } from './mockLogisticaMetricas'
import { mockGestaoContainersMetricas } from './mockGestaoContainersMetricas'
import { mockArmazenagemLeadTimeMetricas } from './mockArmazenagemLeadTimeMetricas'
import {
  calcularProcessos,
  calcularProcessosHistorico,
  calcularVencimentoArmazenagem,
} from '../utils/calcularStatus'
import type { ConfiguracaoMetrica } from '../types/metricas'
import type {
  ColunaTabela,
  ConfiguracaoControle,
  ProcessoComPrazo,
  ProcessoImportacao,
} from '../types/controle'

export type NomeFasePipefy =
  | 'Prontidão'
  | 'Pré Alerta'
  | 'Trânsito Internacional'
  | 'Gestão Aduaneira'
  | 'Trânsito Nacional'
  | 'Faturamento'
  | 'Demurrage'

export type DefinicaoFasePipefy = {
  nome: NomeFasePipefy
  descricao: string
  icone: typeof ClipboardCheck
  metricas: ConfiguracaoMetrica[]
  filtrarProcessos?: (processos: ProcessoImportacao[], metrica: ConfiguracaoMetrica) => ProcessoImportacao[]
}

export const colunasPadraoFase: ColunaTabela[] = [
  { chave: 'status', titulo: 'Status' },
  { chave: 'referencia_cliente', titulo: 'Referência' },
  { chave: 'numero_processo', titulo: 'Processo' },
  { chave: 'responsavel', titulo: 'Responsável' },
  { chave: 'planta', titulo: 'Planta' },
  { chave: 'categoria', titulo: 'Categoria' },
  { chave: 'exportador', titulo: 'Exportador' },
  { chave: 'modal', titulo: 'Modal' },
  { chave: 'horas', titulo: 'Horas' },
  { chave: 'dias', titulo: 'Dias' },
  { chave: 'farol', titulo: 'Farol' },
]

export const FASES_PIPEFY: DefinicaoFasePipefy[] = [
  {
    nome: 'Prontidão',
    descricao: 'Recebimento e conferência de proforma e previsão de disponibilidade da carga.',
    icone: ClipboardCheck,
    metricas: [
      ...mockMetricas.filter((m) => m.id === 11),
      ...mockMetricas.filter((m) => m.id === 12),
      ...mockMetricas.filter((m) => m.id === 9),
      ...mockLogisticaMetricas.filter((m) => [7, 8].includes(m.id)),
    ],
    filtrarProcessos: (processos, metrica) =>
      metrica.id === 11
        ? processos.filter(
          (p) => !(p.analise_proforma || '').toLowerCase().includes('fornecedor recusou'),
        )
        : processos,
  },
  {
    nome: 'Pré Alerta',
    descricao: 'Prontidão da carga, booking, documentos, coleta (Pick Up), draft BL e conhecimento original.',
    icone: BellRing,
    metricas: [
      ...mockMetricas.filter((m) => m.id === 10),
      ...mockMetricas.filter((m) => m.id === 13),
      ...mockMetricas.filter((m) => m.id === 14),
      ...mockMetricas.filter((m) => m.id === 1),
      ...mockMetricas.filter((m) => m.id === 0),
      ...mockMetricas.filter((m) => m.id === 15),
      ...mockMetricas.filter((m) => m.id === 2),
      ...mockMetricas.filter((m) => m.id === 3),
    ],
    filtrarProcessos: (processos, metrica) =>
      metrica.id === 10
        ? processos.filter((p) => p.fase_pipefy === 'PRONTIDÃO')
        : processos,
  },
  {
    nome: 'Trânsito Internacional',
    descricao: 'Embarque (ETD/ATD), envio de instrução de desembaraço, chegada (ETA/ATA) e rota.',
    icone: PlaneTakeoff,
    metricas: [
      ...mockMetricas.filter((m) => m.id === 16),
      ...mockMetricas.filter((m) => m.id === 17),
      ...mockMetricas.filter((m) => m.id === 18),
      ...mockLogisticaMetricas.filter((m) => [1].includes(m.id)),
    ],
    filtrarProcessos: (processos, metrica) =>
      metrica.id === 18
        ? processos.filter((p) => p.fase_pipefy === 'TRANSITO INTERNACIONAL')
        : processos,
  },
  {
    nome: 'Gestão Aduaneira',
    descricao: 'Controle de DTA, presença de carga, registro DI, desembaraço, DANFE, liberação e armazenagem.',
    icone: ShieldCheck,
    metricas: [
      ...mockDesembaracoMetricas.filter((m) => m.id === 12),
      ...mockDesembaracoMetricas.filter((m) => m.id === 13),
      ...mockDesembaracoMetricas.filter((m) => [2, 3, 4, 5, 6, 7].includes(m.id)),
      ...mockArmazenagemLeadTimeMetricas.filter((m) => [1].includes(m.id)),
    ],
    filtrarProcessos: (processos, metrica) =>
      metrica.id === 12 || metrica.id === 13
        ? processos.filter((p) => p.processo_com_dta === true)
        : processos,
  },
  {
    nome: 'Trânsito Nacional',
    descricao: 'Liberação para transporte, saída do recinto, entrega na fábrica e lead time.',
    icone: Truck,
    metricas: [
      ...mockDesembaracoMetricas.filter((m) => [8, 9].includes(m.id)),
      ...mockArmazenagemLeadTimeMetricas.filter((m) => [2].includes(m.id)),
    ],
  },
  {
    nome: 'Faturamento',
    descricao: 'Prazo entre emissão da nota fiscal e faturamento do processo.',
    icone: Receipt,
    metricas: mockLogisticaMetricas.filter((m) => [6].includes(m.id)),
  },
  {
    nome: 'Demurrage',
    descricao: 'Controle de devolução de containers marítimos após entrega na fábrica.',
    icone: Anchor,
    metricas: mockGestaoContainersMetricas.filter((m) => [1].includes(m.id)),
    filtrarProcessos: (processos, metrica) =>
      metrica.id === 1 ? processos.filter((p) => p.modal === 'Marítimo') : processos,
  },
]

export type PainelFaseCalculado = {
  id: string
  titulo: string
  abertos: ProcessoComPrazo[]
  concluidos: ProcessoComPrazo[]
  configuracao: ConfiguracaoControle
}

export function calcularPaineisFase(
  fase: DefinicaoFasePipefy,
  processos: ProcessoImportacao[],
): PainelFaseCalculado[] {
  return fase.metricas.map((metrica) => {
    const processosFiltrados = fase.filtrarProcessos
      ? fase.filtrarProcessos(processos, metrica)
      : processos

    const base = metrica.excluirQuando
      ? processosFiltrados.filter((p) => !metrica.excluirQuando!(p))
      : processosFiltrados

    const isArmazenagem = metrica.titulo === 'VENCIMENTO DE ARMAZENAGEM'

    const abertos = isArmazenagem
      ? calcularVencimentoArmazenagem(base, metrica.slaPorModal)
      : calcularProcessos(
        base,
        metrica.dataInicio,
        metrica.dataFim,
        metrica.slaPorModal,
        metrica.calendarioPorModal,
      )

    const concluidos = calcularProcessosHistorico(
      base,
      metrica.dataInicio,
      metrica.dataFim,
      metrica.slaPorModal,
      metrica.calendarioPorModal,
    )

    const tipoPrazo =
      metrica.unidadePrazoPorModal.Marítimo === 'dias corridos' &&
        metrica.unidadePrazoPorModal.Aéreo === 'dias úteis'
        ? 'Aéreo/Rod: Dias úteis • Marítimo: Dias corridos'
        : metrica.unidadePrazoPorModal.Aéreo === 'dias corridos'
          ? 'Dias corridos'
          : 'Dias úteis (seg-sex)'

    return {
      id: `${fase.nome}-${metrica.id}-${metrica.titulo}`,
      titulo: metrica.titulo,
      abertos,
      concluidos,
      configuracao: {
        titulo: metrica.titulo,
        dataInicio: metrica.dataInicio,
        dataFim: metrica.dataFim,
        colunas: colunasPadraoFase,
        slaPorModal: metrica.slaPorModal,
        tipoPrazo,
      },
    }
  })
}
