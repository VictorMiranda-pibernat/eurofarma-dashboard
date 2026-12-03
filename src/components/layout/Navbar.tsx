import {
  House,
  ChartNoAxesCombined,
  PackageCheck,
  Truck,
  Container,
  Warehouse,
  Database,
  RefreshCw,
  Sun,
  Moon,
} from 'lucide-react'
import { useProcessos } from '../../contexts/ProcessosContext'
import { useTheme } from '../../contexts/ThemeContext'

type NavbarProps = {
  paginaAtiva: string
  onMudarPagina: (pagina: string) => void
}

export function Navbar({
  paginaAtiva,
  onMudarPagina,
}: NavbarProps) {
  const { total, origem, carregando, recarregar } = useProcessos()
  const { isDark, toggleTheme } = useTheme()

  const itens = [
    { nome: 'Home', icone: House },
    { nome: 'Indicadores', icone: ChartNoAxesCombined },
    { nome: 'Desembaraço', icone: PackageCheck },
    { nome: 'Logística e Entregas', icone: Truck },
    { nome: 'Gestão de Containers', icone: Container },
    { nome: 'Armazenagem e Lead Time', icone: Warehouse },
  ]

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-xs transition-colors duration-200 dark:border-[#1E293B] dark:bg-[#0F172A]">
      <div className="flex items-center gap-4 overflow-x-auto">
        {/* Marca Pibernat */}
        <button
          onClick={() => onMudarPagina('Home')}
          className="hidden shrink-0 items-center gap-2.5 border-r border-slate-200 pr-4 sm:flex dark:border-[#1E293B]"
          title="Ir para Home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#07519A] text-xs font-extrabold tracking-tight text-white shadow-xs">
            PB
          </div>
          <div className="text-left leading-tight">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#07519A] dark:text-[#60A5FA]">
              Pibernat
            </span>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              BI Eurofarma
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-1.5">
          {itens.map((item) => {
            const Icon = item.icone
            const ativo = paginaAtiva === item.nome

            return (
              <button
                key={item.nome}
                onClick={() => onMudarPagina(item.nome)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition ${
                  ativo
                    ? 'bg-[#07519A] font-semibold text-white shadow-xs'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-[#07519A] dark:text-slate-300 dark:hover:bg-[#1E293B] dark:hover:text-white'
                }`}
              >
                <Icon size={15} />
                {item.nome}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Controles à direita: Tema, Status BigQuery e Refresh */}
      <div className="flex shrink-0 items-center gap-2.5 pl-4">
        <button
          onClick={toggleTheme}
          title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
          aria-label={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-[#26334D] dark:bg-[#151D2F] dark:text-slate-200 dark:hover:bg-[#1E293B]"
        >
          {isDark ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-[#07519A]" />}
          <span className="hidden md:inline">{isDark ? 'Claro' : 'Escuro'}</span>
        </button>

        <div
          title={`Fonte de dados: ${
            origem === 'bigquery'
              ? 'BigQuery (EUROFARMA_PROCESSOS em tempo real)'
              : origem === 'cache'
              ? 'BigQuery (Cache local rápido)'
              : 'Dados mockados locais'
          }`}
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 dark:border-[#26334D] dark:bg-[#151D2F] dark:text-slate-200"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              origem === 'bigquery' || origem === 'cache'
                ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                : 'bg-amber-400'
            }`}
          />
          <Database size={13} className="text-[#07519A] dark:text-[#60A5FA]" />
          <span className="font-medium">
            {origem === 'mock' ? 'Modo Mock' : `${total} processos`}
          </span>
        </div>

        <button
          onClick={() => recarregar()}
          disabled={carregando}
          title="Recarregar dados do BigQuery"
          className="flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-[#07519A] disabled:opacity-50 dark:border-[#26334D] dark:bg-[#151D2F] dark:text-slate-300 dark:hover:bg-[#1E293B] dark:hover:text-white"
        >
          <RefreshCw size={14} className={carregando ? 'animate-spin text-[#07519A] dark:text-[#60A5FA]' : ''} />
        </button>
      </div>
    </header>
  )
}
