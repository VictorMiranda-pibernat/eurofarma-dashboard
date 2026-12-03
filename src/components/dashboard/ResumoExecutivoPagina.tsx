import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  TrendingUp,
  X,
  Table2,
} from 'lucide-react'
import type { ColunaTabela, ProcessoComPrazo } from '../../types/controle'
import { TabelaProcessos } from './TabelaProcessos'
import { ProcessoDetalhesModal } from './ProcessoDetalhesModal'

export type ResumoMetricaItem = {
  titulo: string
  abertos: ProcessoComPrazo[]
  concluidos: ProcessoComPrazo[]
}

export type FiltroResumoPagina =
  | 'todos'
  | 'concluidos'
  | 'em_aberto'
  | 'planta_principal'

type ProcessoComEtapa = ProcessoComPrazo & {
  etapa_resumo: string
}

type ResumoExecutivoPaginaProps = {
  metricas: ResumoMetricaItem[]
  filtroAtivo: FiltroResumoPagina
  onMudarFiltro: (filtro: FiltroResumoPagina, plantaNome?: string) => void
}

function calcularMediana(valores: number[]): number | null {
  if (valores.length === 0) return null
  const ordenados = [...valores].sort((a, b) => a - b)
  const meio = Math.floor(ordenados.length / 2)
  if (ordenados.length % 2 === 0) {
    return (ordenados[meio - 1] + ordenados[meio]) / 2
  }
  return ordenados[meio]
}

const colunasConsolidado: ColunaTabela[] = [
  { chave: 'etapa_resumo' as keyof ProcessoComPrazo, titulo: 'Etapa / Métrica' },
  { chave: 'dias', titulo: 'Dias' },
  { chave: 'farol', titulo: 'Farol' },
]

export function ResumoExecutivoPagina({
  metricas,
  filtroAtivo,
  onMudarFiltro,
}: ResumoExecutivoPaginaProps) {
  const [painelTabelaAberto, setPainelTabelaAberto] = useState<
    'em_aberto' | 'concluidos' | 'tempo' | 'planta_principal' | null
  >(null)
  const [processoSelecionado, setProcessoSelecionado] =
    useState<ProcessoComPrazo | null>(null)

  const resumo = useMemo(() => {
    const abertosComEtapa: ProcessoComEtapa[] = metricas.flatMap((m) =>
      m.abertos.map((p) => ({ ...p, etapa_resumo: m.titulo })),
    )
    const concluidosComEtapa: ProcessoComEtapa[] = metricas.flatMap((m) =>
      m.concluidos.map((p) => ({ ...p, etapa_resumo: m.titulo })),
    )

    const totalAbertos = abertosComEtapa.length
    const atrasadosAbertos = abertosComEtapa.filter((p) => p.farol === 'Atraso').length
    const alertaAbertos = abertosComEtapa.filter(
      (p) => p.farol === 'Atenção' || p.farol === 'Alerta',
    ).length

    const totalConcluidos = concluidosComEtapa.length
    const noPrazoConcluidos = concluidosComEtapa.filter(
      (p) => p.farol === 'Dentro do Prazo',
    ).length
    const taxaSla =
      totalConcluidos > 0
        ? Math.round((noPrazoConcluidos / totalConcluidos) * 100)
        : null

    // Considera apenas etapas concluídas com duração positiva e realista (dataFim > dataInicio e <= 365d)
    // Evita distorção tanto por datas invertidas (que zeram) quanto por erros de digitação (ex: ano 2926)
    const diasValidos = concluidosComEtapa
      .map((p) => Number(p.dias))
      .filter((d) => !Number.isNaN(d) && d > 0 && d <= 365)
    const medianaDias = calcularMediana(diasValidos)
    const mediaDias =
      diasValidos.length > 0
        ? diasValidos.reduce((acc, d) => acc + d, 0) / diasValidos.length
        : null
    const tempoMedioTexto =
      mediaDias !== null
        ? mediaDias < 1
          ? `${Math.round(mediaDias * 24)}h`
          : `${mediaDias.toFixed(1)}d`
        : '—'
    const medianaTexto =
      medianaDias !== null
        ? medianaDias < 1
          ? `${Math.round(medianaDias * 24)}h`
          : `${medianaDias.toFixed(1)}d`
        : null

    const mapaPlantas = new Map<string, number>()
    const baseAnalise =
      abertosComEtapa.length > 0 ? abertosComEtapa : concluidosComEtapa
    for (const p of baseAnalise) {
      const planta = p.planta?.trim()
      if (planta && planta !== 'Não informada') {
        mapaPlantas.set(planta, (mapaPlantas.get(planta) ?? 0) + 1)
      }
    }
    let plantaDestaque: { nome: string; qtd: number } | null = null
    for (const [nome, qtd] of mapaPlantas.entries()) {
      if (!plantaDestaque || qtd > plantaDestaque.qtd) {
        plantaDestaque = { nome, qtd }
      }
    }

    const mapaModais = new Map<string, number>()
    const baseAtrasos = abertosComEtapa.filter((p) => p.farol === 'Atraso')
    for (const p of baseAtrasos.length > 0 ? baseAtrasos : baseAnalise) {
      const modal = p.modal?.trim()
      if (modal && modal !== 'Não informado') {
        mapaModais.set(modal, (mapaModais.get(modal) ?? 0) + 1)
      }
    }
    let modalDestaque: { nome: string; qtd: number } | null = null
    for (const [nome, qtd] of mapaModais.entries()) {
      if (!modalDestaque || qtd > modalDestaque.qtd) {
        modalDestaque = { nome, qtd }
      }
    }

    const insights: string[] = []
    if (taxaSla !== null) {
      insights.push(
        `Consolidado de todas as ${metricas.length} etapas da página: ${taxaSla}% das entregas cumpriram o SLA.`,
      )
    }
    if (totalAbertos === 0) {
      insights.push('Nenhuma pendência em aberto agora — fila 100% zerada.')
    } else if (atrasadosAbertos > 0) {
      insights.push(
        `${atrasadosAbertos} pendência(s) em atraso somando todas as etapas${
          modalDestaque ? ` (maioria no modal ${modalDestaque.nome})` : ''
        }.`,
      )
    } else {
      insights.push(`${totalAbertos} pendência(s) em acompanhamento, sem atrasos críticos.`)
    }
    if (plantaDestaque && baseAnalise.length > 0) {
      const pct = Math.round((plantaDestaque.qtd / baseAnalise.length) * 100)
      insights.push(
        `${plantaDestaque.nome.replace(/\(\d+-\d+\)/g, '').trim()} concentra ${pct}% do volume.`,
      )
    }

    return {
      abertosComEtapa,
      concluidosComEtapa,
      totalAbertos,
      atrasadosAbertos,
      alertaAbertos,
      totalConcluidos,
      taxaSla,
      tempoMedioTexto,
      medianaTexto,
      qtdTempoValido: diasValidos.length,
      plantaDestaque,
      insights,
    }
  }, [metricas])

  const dadosTabelaConsolidada = useMemo(() => {
    if (!painelTabelaAberto) return []
    if (painelTabelaAberto === 'em_aberto') return resumo.abertosComEtapa
    if (painelTabelaAberto === 'concluidos' || painelTabelaAberto === 'tempo') {
      return resumo.concluidosComEtapa
    }
    if (painelTabelaAberto === 'planta_principal' && resumo.plantaDestaque) {
      const base =
        resumo.abertosComEtapa.length > 0
          ? resumo.abertosComEtapa
          : resumo.concluidosComEtapa
      return base.filter((p) => p.planta?.trim() === resumo.plantaDestaque?.nome)
    }
    return []
  }, [painelTabelaAberto, resumo])

  const tituloTabelaConsolidada =
    painelTabelaAberto === 'em_aberto'
      ? `Pendências em Aberto — Todas as ${metricas.length} etapas da página`
      : painelTabelaAberto === 'concluidos'
      ? `Concluídos (SLA) — Todas as ${metricas.length} etapas da página`
      : painelTabelaAberto === 'tempo'
      ? `Histórico de Tempo por Etapa (Média ${resumo.tempoMedioTexto} | Mediana ${resumo.medianaTexto ?? '-'})`
      : painelTabelaAberto === 'planta_principal'
      ? `Processos da Planta Líder: ${resumo.plantaDestaque?.nome ?? ''}`
      : ''

  function clicarCard(
    card: 'em_aberto' | 'concluidos' | 'tempo' | 'planta_principal',
    filtroAlvo: FiltroResumoPagina,
  ) {
    if (painelTabelaAberto === card) {
      setPainelTabelaAberto(null)
      onMudarFiltro('todos')
    } else {
      setPainelTabelaAberto(card)
      onMudarFiltro(filtroAlvo, resumo.plantaDestaque?.nome)
    }
  }

  return (
    <div className="space-y-3">
      {/* Cabeçalho explicando o escopo do resumo */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
        <span>
          Visão Consolidada da Página ({metricas.length} {metricas.length === 1 ? 'etapa' : 'etapas'} somadas)
        </span>
        <span className="font-normal normal-case text-slate-400 dark:text-blue-300/70">
          Clique em qualquer card abaixo para abrir a tabela consolidada e filtrar os gráficos
        </span>
      </div>

      {/* Cards executivos interativos */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => clicarCard('concluidos', 'concluidos')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition ${
            painelTabelaAberto === 'concluidos' || filtroAtivo === 'concluidos'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              SLA Atingido (Todas Etapas)
            </span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.taxaSla !== null ? `${resumo.taxaSla}%` : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              ({resumo.totalConcluidos} registros)
            </span>
          </div>
          {resumo.taxaSla !== null && (
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#091F3D]">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${resumo.taxaSla}%` }}
              />
            </div>
          )}
          <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            <Table2 size={11} />
            {painelTabelaAberto === 'concluidos' ? 'Ocultar tabela consolidada' : 'Clique para abrir tabela'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => clicarCard('em_aberto', 'em_aberto')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition ${
            painelTabelaAberto === 'em_aberto' || filtroAtivo === 'em_aberto'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Pendências em Aberto (Total)
            </span>
            <AlertTriangle
              size={16}
              className={resumo.atrasadosAbertos > 0 ? 'text-red-500' : 'text-[#07519A] dark:text-[#60A5FA]'}
            />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.totalAbertos}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              {resumo.atrasadosAbertos > 0
                ? `${resumo.atrasadosAbertos} em atraso`
                : resumo.alertaAbertos > 0
                ? `${resumo.alertaAbertos} em alerta`
                : 'sem atrasos'}
            </span>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            <Table2 size={11} />
            {painelTabelaAberto === 'em_aberto' ? 'Ocultar tabela consolidada' : 'Clique para abrir tabela e filtrar'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => clicarCard('tempo', 'concluidos')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition ${
            painelTabelaAberto === 'tempo'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Tempo Médio da Etapa
            </span>
            <Clock size={16} className="text-[#07519A] dark:text-[#60A5FA]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.tempoMedioTexto}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              {resumo.medianaTexto ? `mediana ${resumo.medianaTexto}` : 'sem dados'}
            </span>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            <Table2 size={11} />
            {painelTabelaAberto === 'tempo' ? 'Ocultar tabela consolidada' : `Base: ${resumo.qtdTempoValido} registro(s) válidos`}
          </span>
        </button>

        <button
          type="button"
          disabled={!resumo.plantaDestaque}
          onClick={() => clicarCard('planta_principal', 'planta_principal')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition disabled:opacity-60 ${
            painelTabelaAberto === 'planta_principal' || filtroAtivo === 'planta_principal'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Planta Líder (Página)
            </span>
            <TrendingUp size={16} className="text-[#07519A] dark:text-[#60A5FA]" />
          </div>
          <div className="mt-2">
            <span
              title={resumo.plantaDestaque?.nome}
              className="block truncate text-sm font-bold text-slate-900 dark:text-white"
            >
              {resumo.plantaDestaque
                ? resumo.plantaDestaque.nome.replace(/\(\d+-\d+\)/g, '').trim()
                : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              {resumo.plantaDestaque
                ? `${resumo.plantaDestaque.qtd} registro(s)`
                : 'Sem registros'}
            </span>
          </div>
          <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            <Table2 size={11} />
            {painelTabelaAberto === 'planta_principal' ? 'Ocultar tabela consolidada' : 'Clique para abrir e filtrar'}
          </span>
        </button>
      </div>

      {/* Faixa de Insights + Indicador de filtro ativo */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-xs text-[#07519A] dark:border-[#1E4A7D] dark:bg-[#091F3D] dark:text-blue-100">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#07519A] dark:text-[#60A5FA]">
            <Sparkles size={14} />
            Resumo:
          </span>
          {resumo.insights.map((texto, idx) => (
            <span key={idx} className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#07519A] dark:bg-[#60A5FA]" />
              {texto}
            </span>
          ))}
        </div>

        {(filtroAtivo !== 'todos' || painelTabelaAberto !== null) && (
          <button
            type="button"
            onClick={() => {
              setPainelTabelaAberto(null)
              onMudarFiltro('todos')
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[#07519A] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#064585]"
          >
            <X size={12} />
            Limpar seleção
          </button>
        )}
      </div>

      {/* Tabela Consolidada ao clicar em qualquer card do resumo */}
      {painelTabelaAberto && (
        <div className="rounded-2xl border-2 border-[#07519A]/40 bg-white p-5 shadow-sm dark:border-[#60A5FA]/40 dark:bg-[#0E294D]">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1.5 rounded-full bg-[#07519A] dark:bg-[#60A5FA]" />
              <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                {tituloTabelaConsolidada}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setPainelTabelaAberto(null)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-[#1E4A7D] dark:text-blue-100 dark:hover:bg-[#14396B]"
            >
              Fechar tabela
            </button>
          </div>

          <TabelaProcessos
            dados={dadosTabelaConsolidada}
            colunas={colunasConsolidado}
            tituloExportacao={tituloTabelaConsolidada}
            onSelecionarProcesso={setProcessoSelecionado}
          />
        </div>
      )}

      <ProcessoDetalhesModal
        processo={processoSelecionado}
        onFechar={() => setProcessoSelecionado(null)}
      />
    </div>
  )
}
