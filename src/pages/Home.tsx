import {
  ChartNoAxesCombined,
  PackageCheck,
  Truck,
  Container,
  Warehouse,
  ArrowRight,
} from 'lucide-react'

type HomeProps = {
  onMudarPagina?: (pagina: string) => void
}

const atalhos = [
  { nome: 'Indicadores', desc: 'Pré-embarque e documentos', icone: ChartNoAxesCombined },
  { nome: 'Desembaraço', desc: 'Chegada, DI, DANFE e liberação', icone: PackageCheck },
  { nome: 'Logística e Entregas', desc: 'Trânsito internacional e rotas', icone: Truck },
  { nome: 'Gestão de Containers', desc: 'Devolução de equipamentos', icone: Container },
  { nome: 'Armazenagem e Lead Time', desc: 'Recinto e tempo total', icone: Warehouse },
]

function Home({ onMudarPagina }: HomeProps) {
  return (
    <main className="relative flex min-h-[calc(100vh-64px)] w-full overflow-hidden bg-white transition-colors duration-200 dark:bg-[#081C38]">
      {/* Painel azul Pibernat */}
      <section
        className="
          relative z-10 flex w-[68%] flex-col justify-between
          bg-gradient-to-br from-[#07519A] via-[#064585] to-[#042F5C]
          px-[8%] py-14
          rounded-br-[32%_100%]
          shadow-[12px_5px_24px_rgba(7,81,154,0.28)]
          max-md:w-full
          max-md:rounded-br-[45%_20%]
          max-md:px-6
          max-md:py-10
        "
      >
        <div className="my-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#BFDBFE]">
            Pibernat Logística • Operação Eurofarma
          </div>

          <h1 className="flex flex-col text-[clamp(40px,5vw,64px)] font-extrabold leading-[1.05] tracking-[-1.5px] text-white">
            <span>Dashboard</span>
            <span className="text-[#91A9E6]">Importação</span>
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-blue-100/90 sm:text-base">
            Farol operacional em tempo real com monitoramento de SLAs por modal,
            etapas aduaneiras, devolução de containers e vencimento de armazenagem.
          </p>

          {onMudarPagina && (
            <div className="grid max-w-2xl grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
              {atalhos.map((item) => {
                const Icon = item.icone
                return (
                  <button
                    key={item.nome}
                    onClick={() => onMudarPagina(item.nome)}
                    className="group flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-left backdrop-blur-xs transition hover:border-white/35 hover:bg-white/20"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <Icon size={16} className="shrink-0 text-[#91A9E6]" />
                      <div className="truncate">
                        <div className="truncate text-xs font-semibold text-white">
                          {item.nome}
                        </div>
                        <div className="truncate text-[11px] text-blue-100/75">
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={13} className="shrink-0 text-white/60 transition group-hover:translate-x-0.5 group-hover:text-white" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <p className="mt-8 text-sm font-semibold tracking-wide text-blue-100/80">
          BI de Gerenciamento | Importação
        </p>
      </section>

      {/* Logos oficiais Eurofarma e Pibernat */}
      <section className="flex flex-1 flex-col items-center justify-center gap-10 px-6 max-md:hidden">
        <div className="flex flex-col items-center gap-10 rounded-3xl border border-slate-200/80 bg-white px-12 py-12 shadow-xl shadow-blue-950/10">
          <img
            src="/images/eurofarma_oficial.svg"
            alt="Eurofarma"
            className="block h-auto w-64 object-contain"
          />
          <div className="h-px w-48 bg-slate-200" />
          <img
            src="/images/pibernat_logo.svg"
            alt="Pibernat"
            className="block h-auto w-64 object-contain"
          />
        </div>
      </section>
    </main>
  )
}

export default Home
