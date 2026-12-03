import { useMemo } from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import type { ProcessoComPrazo } from '../../types/controle'

export type ResumoMetricaItem = {
  titulo: string
  abertos: ProcessoComPrazo[]
  concluidos: ProcessoComPrazo[]
}

type ResumoExecutivoPaginaProps = {
  metricas: ResumoMetricaItem[]
}

export function ResumoExecutivoPagina({ metricas }: ResumoExecutivoPaginaProps) {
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

    const tempoMedioDias =
      totalConcluidos > 0
        ? (
            todosConcluidos.reduce((acc, p) => acc + (Number(p.dias) || 0), 0) /
            totalConcluidos
          ).toFixed(1)
        : null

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

    // Modal predominante nos atrasos (ou no volume)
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

    // Gera insights automáticos executivos
    const insights: string[] = []
    if (taxaSla !== null) {
      insights.push(
        `${taxaSla}% das etapas concluídas (${noPrazoConcluidos} de ${totalConcluidos}) foram entregues dentro do SLA.`,
      )
    }
    if (totalAbertos === 0) {
      insights.push(
        'Nenhuma pendência em aberto no momento — operação 100% em dia nesta frente.',
      )
    } else if (atrasadosAbertos > 0) {
      insights.push(
        `${atrasadosAbertos} processo(s) em aberto exigem ação prioritária (farol vermelho)${
          modalDestaque ? `, com concentração no modal ${modalDestaque.nome}` : ''
        }.`,
      )
    } else {
      insights.push(
        `${totalAbertos} processo(s) em acompanhamento ativo, sem atrasos críticos no momento.`,
      )
    }
    if (plantaDestaque && baseAnalise.length > 0) {
      const pct = Math.round((plantaDestaque.qtd / baseAnalise.length) * 100)
      insights.push(
        `Planta ${plantaDestaque.nome.replace(/\(\d+-\d+\)/g, '').trim()} representa ${pct}% do volume analisado.`,
      )
    }

    return {
      totalAbertos,
      atrasadosAbertos,
      alertaAbertos,
      totalConcluidos,
      taxaSla,
      tempoMedioDias,
      plantaDestaque,
      insights,
    }
  }, [metricas])

  return (
    <div className="space-y-3">
      {/* Cards executivos da página */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-[#1B4478] dark:bg-[#0E294D]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Cumprimento de SLA
            </span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.taxaSla !== null ? `${resumo.taxaSla}%` : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              ({resumo.totalConcluidos} concluídos)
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
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-[#1B4478] dark:bg-[#0E294D]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Fila em Aberto (Farol)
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
                ? `${resumo.alertaAbertos} em atenção/alerta`
                : 'sem atrasos críticos'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-[#1B4478] dark:bg-[#0E294D]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Tempo Médio da Etapa
            </span>
            <Clock size={16} className="text-[#07519A] dark:text-[#60A5FA]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {resumo.tempoMedioDias !== null ? `${resumo.tempoMedioDias}d` : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/70">
              média nos concluídos
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-[#1B4478] dark:bg-[#0E294D]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75">
              Planta Principal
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
                ? `${resumo.plantaDestaque.qtd} registro(s) nesta etapa`
                : 'Sem registros'}
            </span>
          </div>
        </div>
      </div>

      {/* Faixa de Insights Automáticos */}
      {resumo.insights.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-xs text-[#07519A] dark:border-[#1E4A7D] dark:bg-[#091F3D] dark:text-blue-100">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#07519A] dark:text-[#60A5FA]">
            <Sparkles size={14} />
            Insights:
          </span>
          {resumo.insights.map((texto, idx) => (
            <span key={idx} className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#07519A] dark:bg-[#60A5FA]" />
              {texto}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
