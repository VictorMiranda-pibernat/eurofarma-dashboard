import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'

import type { ProcessoComPrazo } from '../../types/controle'
import { useTheme } from '../../contexts/ThemeContext'

const cores: Record<string, string> = {
  'Dentro do Prazo': '#16A34A',
  Atenção: '#EAB308',
  Alerta: '#F97316',
  Atraso: '#DC2626',
  Pendente: '#64748B',
}

type GraficoStatusProps = {
  dados: ProcessoComPrazo[]
}

export function GraficoStatus({ dados }: GraficoStatusProps) {
  const { isDark } = useTheme()

  const status = Object.entries(cores)
    .map(([nome, cor]) => ({
      name: nome,
      value: dados.filter((item) => item.farol === nome).length,
      cor,
    }))
    .filter((item) => item.value > 0)

  return (
    <div className="flex min-h-[260px] flex-col justify-center rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-[#1E293B] dark:bg-[#0F172A]">
      <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        Distribuição por status
      </h3>

      {dados.length > 0 ? (
        <ResponsiveContainer width="100%" height={230}>
          <PieChart>
            <Pie
              data={status}
              dataKey="value"
              nameKey="name"
              cx="45%"
              cy="50%"
              innerRadius={48}
              outerRadius={82}
              paddingAngle={2}
              label={({ percent }) =>
                `${((percent ?? 0) * 100).toFixed(0)}%`
              }
            >
              {status.map((item) => (
                <Cell key={item.name} fill={item.cor} />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                background: isDark ? '#0F172A' : '#FFFFFF',
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                borderRadius: '8px',
                color: isDark ? '#F8FAFC' : '#0F172A',
                fontSize: '12px',
              }}
            />

            <Legend
              verticalAlign="middle"
              align="right"
              layout="vertical"
              wrapperStyle={{
                color: isDark ? '#CBD5E1' : '#334155',
                fontSize: '11px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <p className="py-16 text-center text-sm text-slate-400 dark:text-slate-500">
          Nenhum processo encontrado.
        </p>
      )}
    </div>
  )
}
