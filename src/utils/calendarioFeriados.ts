
import Holidays from 'date-holidays'

const calendarioSaoPaulo = new Holidays('BR', 'SP', 'SP', {
  timezone: 'America/Sao_Paulo',
  languages: ['pt'],
})

/**
 * Retorna feriados públicos e bancários de São Paulo.
 * Pontos facultativos não são excluídos automaticamente.
 */
export function obterFeriadosDoAno(ano: number): string[] {
  return calendarioSaoPaulo
    .getHolidays(ano)
    .filter(
      (feriado) =>
        feriado.type === 'public' ||
        feriado.type === 'bank',
    )
    .map((feriado) => feriado.date.slice(0, 10))
}

/**
 * Retorna os feriados de um intervalo de anos.
 */
export function obterFeriadosDoPeriodo(
  anoInicial: number,
  anoFinal: number,
): Set<string> {
  const feriados = new Set<string>()

  for (let ano = anoInicial; ano <= anoFinal; ano++) {
    obterFeriadosDoAno(ano).forEach((data) => {
      feriados.add(data)
    })
  }

  return feriados
}
