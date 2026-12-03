import { useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'

import { Indicador } from './Indicador'
import { GraficoStatus } from './GraficoStatus'
import { TabelaProcessos, rotulosDatas } from './TabelaProcessos'

import type {
  ProcessoComPrazo,
  ConfiguracaoControle,
} from '../../types/controle'

type ControleOperacionalProps = {
  dados: ProcessoComPrazo[]
  dadosHistorico?: ProcessoComPrazo[]
  configuracao: ConfiguracaoControle
}

function normalizarTexto(valor: string | null | undefined): string {
  return valor?.trim() ?? ''
}

export function ControleOperacional({
  dados,
  dadosHistorico,
  configuracao,
}: ControleOperacionalProps) {
  const [modoVisualizacao, setModoVisualizacao] = useState<'aberto' | 'historico'>('aberto')
  const [planta, setPlanta] = useState('')
  const [modal, setModal] = useState('')
  const [categoria, setCategoria] = useState('')
  const [responsavel, setResponsavel] = useState('')
  const [situacaoPrazo, setSituacaoPrazo] = useState('')

  const baseAtiva =
    modoVisualizacao === 'historico' && dadosHistorico ? dadosHistorico : dados

  const dadosSemSituacao = useMemo(() => {
    return baseAtiva.filter(
      (processo) =>
        (!planta || normalizarTexto(processo.planta) === planta) &&
        (!modal || normalizarTexto(processo.modal) === modal) &&
        (!categoria || normalizarTexto(processo.categoria) === categoria) &&
        (!responsavel || normalizarTexto(processo.responsavel) === responsavel),
    )
  }, [baseAtiva, planta, modal, categoria, responsavel])

  const dadosFiltrados = useMemo(() => {
    return dadosSemSituacao.filter(
      (processo) =>
        !situacaoPrazo ||
        (situacaoPrazo === 'Prazo' && processo.farol === 'Dentro do Prazo') ||
        (situacaoPrazo === 'Atencao' && processo.farol === 'Atenção') ||
        (situacaoPrazo === 'Alerta' && processo.farol === 'Alerta') ||
        (situacaoPrazo === 'Atraso' && processo.farol === 'Atraso') ||
        (situacaoPrazo === 'Pendente' && processo.farol === 'Pendente'),
    )
  }, [dadosSemSituacao, situacaoPrazo])

  const quantidade = (status: string) =>
    dadosSemSituacao.filter((item) => item.farol === status).length

  function limparFiltros() {
    setPlanta('')
    setModal('')
    setCategoria('')
    setResponsavel('')
    setSituacaoPrazo('')
  }

  function alternarSituacao(novaSituacao: string) {
    setSituacaoPrazo((prev) => (prev === novaSituacao ? '' : novaSituacao))
  }

  const opcoes = {
    planta: [...new Set(baseAtiva.map((item) => normalizarTexto(item.planta)).filter(Boolean))],
    modal: [...new Set(baseAtiva.map((item) => normalizarTexto(item.modal)).filter(Boolean))],
    categoria: [...new Set(baseAtiva.map((item) => normalizarTexto(item.categoria)).filter(Boolean))],
    responsavel: [...new Set(baseAtiva.map((item) => normalizarTexto(item.responsavel)).filter(Boolean))],
  }

  const classesSelect =
    'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-[#07519A] dark:border-[#26334D] dark:bg-[#0F172A] dark:text-slate-200 dark:focus:border-[#60A5FA]'

  const labelInicio = rotulosDatas[configuracao.dataInicio] ?? String(configuracao.dataInicio)
  const labelFim = rotulosDatas[configuracao.dataFim] ?? String(configuracao.dataFim)

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors duration-200 dark:border-[#1E293B] dark:bg-[#151D2F]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-[#1E293B]">
        <div className="flex items-center gap-3">
          <span className="h-6 w-1.5 rounded-full bg-[#07519A] dark:bg-[#60A5FA]" />
          <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            {configuracao.titulo}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dadosHistorico && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-[#26334D] dark:bg-[#0F172A]">
              <button
                type="button"
                onClick={() => setModoVisualizacao('aberto')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  modoVisualizacao === 'aberto'
                    ? 'bg-[#07519A] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Em Aberto ({dados.length})
              </button>
              <button
                type="button"
                onClick={() => setModoVisualizacao('historico')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  modoVisualizacao === 'historico'
                    ? 'bg-[#07519A] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Concluídos ({dadosHistorico.length})
              </button>
            </div>
          )}

          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-[#07519A] dark:bg-[#0F172A] dark:text-[#93C5FD]">
            Referência: {labelInicio} → {labelFim}
          </span>
        </div>
      </div>

      {/* Filtros locais */}
      <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
        <select
          className={classesSelect}
          value={planta}
          onChange={(e) => setPlanta(e.target.value)}
        >
          <option value="">Todas as plantas</option>
          {opcoes.planta.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          className={classesSelect}
          value={modal}
          onChange={(e) => setModal(e.target.value)}
        >
          <option value="">Todos os modais</option>
          {opcoes.modal.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          className={classesSelect}
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {opcoes.categoria.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          className={classesSelect}
          value={responsavel}
          onChange={(e) => setResponsavel(e.target.value)}
        >
          <option value="">Todos os responsáveis</option>
          {opcoes.responsavel.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          className={classesSelect}
          value={situacaoPrazo}
          onChange={(e) => setSituacaoPrazo(e.target.value)}
        >
          <option value="">Todas as situações</option>
          <option value="Prazo">Dentro do Prazo</option>
          <option value="Atencao">Atenção</option>
          <option value="Alerta">Alerta</option>
          <option value="Atraso">Atraso</option>
          <option value="Pendente">Pendente</option>
        </select>

        <button
          onClick={limparFiltros}
          title="Limpar todos os filtros"
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-[#07519A] dark:border-[#26334D] dark:bg-[#0F172A] dark:text-slate-300 dark:hover:bg-[#1E293B]"
        >
          <RefreshCw size={14} />
          <span>Limpar</span>
        </button>
      </div>

      {/* Indicadores clicáveis e gráfico */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:col-span-2">
          <Indicador
            titulo="Total de processos"
            valor={dadosSemSituacao.length}
            borda="border-l-[#07519A]"
            ativo={situacaoPrazo === ''}
            onClick={() => setSituacaoPrazo('')}
          />

          <Indicador
            titulo="Dentro do Prazo"
            valor={quantidade('Dentro do Prazo')}
            totalBase={dadosSemSituacao.length}
            cor="text-emerald-600 dark:text-emerald-400"
            borda="border-l-emerald-500"
            ativo={situacaoPrazo === 'Prazo'}
            onClick={() => alternarSituacao('Prazo')}
          />

          <Indicador
            titulo="Atenção"
            valor={quantidade('Atenção')}
            totalBase={dadosSemSituacao.length}
            cor="text-amber-600 dark:text-amber-400"
            borda="border-l-amber-500"
            ativo={situacaoPrazo === 'Atencao'}
            onClick={() => alternarSituacao('Atencao')}
          />

          <Indicador
            titulo="Alerta"
            valor={quantidade('Alerta')}
            totalBase={dadosSemSituacao.length}
            cor="text-orange-600 dark:text-orange-400"
            borda="border-l-orange-500"
            ativo={situacaoPrazo === 'Alerta'}
            onClick={() => alternarSituacao('Alerta')}
          />

          <Indicador
            titulo="Atrasados"
            valor={quantidade('Atraso')}
            totalBase={dadosSemSituacao.length}
            cor="text-red-600 dark:text-red-400"
            borda="border-l-red-500"
            ativo={situacaoPrazo === 'Atraso'}
            onClick={() => alternarSituacao('Atraso')}
          />

          <Indicador
            titulo="Pendentes"
            valor={quantidade('Pendente')}
            totalBase={dadosSemSituacao.length}
            cor="text-slate-600 dark:text-slate-400"
            borda="border-l-slate-400"
            ativo={situacaoPrazo === 'Pendente'}
            onClick={() => alternarSituacao('Pendente')}
          />
        </div>

        <GraficoStatus dados={dadosFiltrados} />
      </div>

      <TabelaProcessos
        dados={dadosFiltrados}
        colunas={configuracao.colunas}
        dataInicio={configuracao.dataInicio}
        dataFim={configuracao.dataFim}
      />
    </section>
  )
}
