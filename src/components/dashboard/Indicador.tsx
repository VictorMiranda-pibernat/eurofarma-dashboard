type IndicadorProps = {
  titulo: string
  valor: number
  totalBase?: number
  cor?: string
  borda?: string
  ativo?: boolean
  onClick?: () => void
}

export function Indicador({
  titulo,
  valor,
  totalBase,
  cor = 'text-[#07519A] dark:text-[#60A5FA]',
  borda = 'border-l-[#07519A]',
  ativo = false,
  onClick,
}: IndicadorProps) {
  const percentual =
    totalBase && totalBase > 0 ? Math.round((valor / totalBase) * 100) : null

  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex w-full flex-col justify-between rounded-xl border border-l-4 ${borda} p-4 text-left transition ${
        ativo
          ? 'border-[#07519A] bg-blue-50/70 ring-1 ring-[#07519A]/30 dark:border-[#60A5FA] dark:bg-[#133866] dark:ring-[#60A5FA]/30'
          : 'border-slate-200 bg-slate-50/70 dark:border-[#1B4478] dark:bg-[#091F3D]'
      } ${onClick ? 'cursor-pointer hover:border-[#07519A]/50 hover:bg-blue-50/40 dark:hover:border-[#60A5FA]/50 dark:hover:bg-[#133866]/80' : ''}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-blue-200/75">
        {titulo}
      </p>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className={`text-3xl font-bold tracking-tight ${cor}`}>{valor}</p>
        {percentual !== null && (
          <span className="text-xs font-medium text-slate-400 dark:text-blue-200/60">
            {percentual}%
          </span>
        )}
      </div>
    </Tag>
  )
}
