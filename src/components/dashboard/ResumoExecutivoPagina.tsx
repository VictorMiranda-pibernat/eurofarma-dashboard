import { useMemo } from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'
import type { ProcessoComPrazo } from '../../types/controle'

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

export function ResumoExecutivoPagina({
  metricas,
  filtroAtivo,
  onMudarFiltro,
}: ResumoExecutivoPaginaProps) {
  const resumo = useMemo(() => {
    const todosAbertos = metricas.flatMap((m) => m.abertos)
    const todosConcluidos = metricas.flatMap((m) => m.concluidos)

    const totalAbertos = todosAbertos.length
    const atrasadosAbertos = todosAbertos.filter((p) => p.farol === 'Atraso').length
    const alertaAbertos = todosAbertos.filter(
      (p) => p.farol === 'Atenção' || p.farol === 'Alerta',
    ).length

    const totalConcluidos = todosConcluidos.length
    const noPrazoConcluidos = todosConcluidos.filter(
      (p) => p.farol === 'Dentro do Prazo',
    ).length
    const taxaSla =
      totalConcluidos > 0
        ? Math.round((noPrazoConcluidos / totalConcluidos) * 100)
        : null

    // Usa mediana (imune a erros de digitação de datas extremas na base)
    const diasValidos = todosConcluidos
      .map((p) => Number(p.dias))
      .filter((d) => !Number.isNaN(d) && d >= 0 && d <= 365)
    const medianaDias = calcularMediana(diasValidos)
    const tempoTipicoDias = medianaDias !== null ? medianaDias.toFixed(1) : null

    // Planta com maior volume na etapa
    const mapaPlantas = new Map<string, number>()
    const baseAnalise = todosAbertos.length > 0 ? todosAbertos : todosConcluidos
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

    // Modal predominante nos atrasos
    const mapaModais = new Map<string, number>()
    const baseAtrasos = todosAbertos.filter((p) => p.farol === 'Atraso')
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
        `${taxaSla}% das entregas desta frente cumpriram o prazo de SLA.`,
      )
    }
    if (totalAbertos === 0) {
      insights.push('Nenhuma pendência em aberto agora — fila 100% zerada.')
    } else if (atrasadosAbertos > 0) {
      insights.push(
        `${atrasadosAbertos} pendência(s) em atraso${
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
      totalAbertos,
      atrasadosAbertos,
      alertaAbertos,
      totalConcluidos,
      taxaSla,
      tempoTipicoDias,
      plantaDestaque,
      insights,
    }
  }, [metricas])

  function alternar(alvo: FiltroResumoPagina) {
    if (filtroAtivo === alvo) {
      onMudarFiltro('todos')
    } else {
      onMudarFiltro(alvo, resumo.plantaDestaque?.nome)
    }
  }

  return (
    <div className="space-y-3">
      {/* Cards executivos interativos */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => alternar('concluidos')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition ${
            filtroAtivo === 'concluidos'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              SLA Atingido (Concluídos)
            </span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.taxaSla !== null ? `${resumo.taxaSla}%` : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              em {metricas.length} etapa(s)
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
          <span className="mt-2 block text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            {filtroAtivo === 'concluidos' ? 'Filtro ativo (clique para limpar)' : 'Clique para focar nos concluídos'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => alternar('em_aberto')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition ${
            filtroAtivo === 'em_aberto'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Pendências em Aberto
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
          <span className="mt-3 block text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            {filtroAtivo === 'em_aberto' ? 'Mostrando só etapas em aberto' : 'Clique para ver só o que está em aberto'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => alternar('concluidos')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Tempo Típico (Mediana)
            </span>
            <Clock size={16} className="text-[#07519A] dark:text-[#60A5FA]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.tempoTipicoDias !== null ? `${resumo.tempoTipicoDias}d` : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              por etapa concluída
            </span>
          </div>
          <span className="mt-3 block text-[10px] font-medium text-slate-400 dark:text-blue-200/60">
            Mediana real (sem distorção de datas)
          </span>
        </button>

        <button
          type="button"
          disabled={!resumo.plantaDestaque}
          onClick={() => alternar('planta_principal')}
          className={`rounded-2xl border p-4 text-left shadow-xs transition disabled:opacity-60 ${
            filtroAtivo === 'planta_principal'
              ? 'border-[#07519A] bg-blue-50/80 ring-2 ring-[#07519A]/40 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/40'
              : 'border-slate-200 bg-white hover:border-[#07519A]/40 dark:border-[#1B4478] dark:bg-[#0E294D] dark:hover:border-[#60A5FA]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Planta Líder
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
          <span className="mt-2 block text-[10px] font-medium text-[#07519A] dark:text-[#93C5FD]">
            {filtroAtivo === 'planta_principal' ? 'Filtro ativo (clique para limpar)' : 'Clique para filtrar esta planta'}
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

        {filtroAtivo !== 'todos' && (
          <button
            type="button"
            onClick={() => onMudarFiltro('todos')}
            className="inline-flex items-center gap-1 rounded-lg bg-[#07519A] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#064585]"
          >
            <X size={12} />
            Limpar filtro do resumo
          </button>
        )}
      </div>
    </div>
  )
}
