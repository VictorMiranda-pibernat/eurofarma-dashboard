import {
  addDays,
  differenceInMilliseconds,
  format,
  isBefore,
  isValid,
  max,
  min,
  parse,
  parseISO,
  startOfDay,
} from 'date-fns'

import type {
  ProcessoImportacao,
  ProcessoComPrazo,
  StatusPrazo,
} from '../types/controle'

import type {
  ConfiguracaoSla,
  Modal,
  CalendarioOperacional,
} from '../types/metricas'

import { calendarioPadrao } from '../types/metricas'
import { obterFeriadosDoPeriodo } from './calendarioFeriados'

function converterData(valor: string | null): Date | null {
  if (!valor) return null

  const valorLimpo = valor.trim()

  if (!valorLimpo) return null

  // Data brasileira: DD/MM/AAAA
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(valorLimpo)) {
    const data = parse(valorLimpo, 'dd/MM/yyyy', new Date())

    return isValid(data) ? data : null
  }

  // Data ISO sem horário: AAAA-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(valorLimpo)) {
    const data = parseISO(valorLimpo)

    return isValid(data) ? data : null
  }

  // Data ISO com horário
  const data = new Date(valorLimpo)

  return isValid(data) ? data : null
}

function formatarData(data: Date): string {
  return format(data, 'yyyy-MM-dd')
}

function obterFeriados(
  calendario: CalendarioOperacional,
  dataInicio: Date,
  dataFim: Date,
): Set<string> {
  const feriados = new Set(calendario.feriados)

  // Calendários corridos não recebem feriados automáticos.
  if (!calendario.feriadosAutomaticos) {
    return feriados
  }

  const anoInicial = dataInicio.getFullYear()
  const anoFinal = dataFim.getFullYear()

  const feriadosAutomaticos = obterFeriadosDoPeriodo(
    anoInicial,
    anoFinal,
  )

  feriadosAutomaticos.forEach((data) => {
    feriados.add(data)
  })

  return feriados
}

function calcularHorasUteis(
  inicio: string | null,
  fim: string | null,
  calendario: CalendarioOperacional,
): number {
  const dataInicio = converterData(inicio)
  const dataFim = fim ? converterData(fim) : new Date()

  if (!dataInicio || !dataFim) return 0
  if (!isValid(dataInicio) || !isValid(dataFim)) return 0

  // Protege contra erros de digitação na base (ex: ano 2926)
  if (
    dataInicio.getFullYear() < 2020 ||
    dataInicio.getFullYear() > 2035 ||
    dataFim.getFullYear() < 2020 ||
    dataFim.getFullYear() > 2035
  ) {
    return 0
  }
  
  if (!isBefore(dataInicio, dataFim)) return 0

  const feriados = obterFeriados(
    calendario,
    dataInicio,
    dataFim,
  )

  let totalMilissegundos = 0

  let diaAtual = startOfDay(dataInicio)

  while (isBefore(diaAtual, dataFim)) {
    const diaSemana = diaAtual.getDay()
    const dataFormatada = formatarData(diaAtual)

    const diaConsiderado =
      calendario.diasConsiderados.includes(diaSemana) &&
      !feriados.has(dataFormatada)

    if (diaConsiderado) {
      const inicioDoDia = diaAtual
      const fimDoDia = addDays(inicioDoDia, 1)

      const inicioContagem = max([
        dataInicio,
        inicioDoDia,
      ])

      const fimContagem = min([
        dataFim,
        fimDoDia,
      ])

      if (isBefore(inicioContagem, fimContagem)) {
        totalMilissegundos += differenceInMilliseconds(
          fimContagem,
          inicioContagem,
        )
      }
    }

    diaAtual = addDays(diaAtual, 1)
  }

  const horas = totalMilissegundos / (1000 * 60 * 60)

  return Number(horas.toFixed(2))
}

function identificarModal(modal: string): Modal | null {
  const valor = modal.trim().toLowerCase()

  if (valor === 'aéreo' || valor === 'aereo') {
    return 'Aéreo'
  }

  if (valor === 'marítimo' || valor === 'maritimo') {
    return 'Marítimo'
  }

  if (valor === 'rodoviário' || valor === 'rodoviario') {
    return 'Rodoviário'
  }

  return null
}

export function classificarPrazoPorHoras(
  horas: number,
  faixas: ConfiguracaoSla[keyof ConfiguracaoSla],
): StatusPrazo {
  if (horas <= faixas.verdeAteHoras) {
    return 'Dentro do Prazo'
  }

  if (horas <= faixas.atencaoAteHoras) {
    return 'Atenção'
  }

  if (horas <= faixas.alertaAteHoras) {
    return 'Alerta'
  }

  return 'Atraso'
}

export function isProcessoFinalizadoOuCancelado(
  status: string | null | undefined,
): boolean {
  if (!status) return false

  const normalizado = status
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  return (
    normalizado.includes('importacao concluida') ||
    normalizado.includes('processo finalizado') ||
    normalizado.includes('processo cancelado') ||
    normalizado === 'finalizado' ||
    normalizado === 'cancelado'
  )
}

export function formatarDataExibicao(
  valor: string | null | undefined,
): string {
  if (!valor || !valor.trim()) return '-'

  const data = converterData(valor)
  if (!data) return valor

  const dia = format(data, 'dd')
  const mes = format(data, 'MM')
  const ano = format(data, 'yyyy')
  const hora = data.getHours()
  const minuto = data.getMinutes()

  if (hora === 0 && minuto === 0) {
    return `${dia}/${mes}/${ano}`
  }

  return `${dia}/${mes}/${ano} ${format(data, 'HH:mm')}`
}

export function calcularProcessosHistorico(
  dados: ProcessoImportacao[],
  dataInicio: keyof ProcessoImportacao,
  dataFim: keyof ProcessoImportacao,
  slaPorModal: ConfiguracaoSla,
  calendario: CalendarioOperacional | Record<Modal, CalendarioOperacional> = calendarioPadrao,
): ProcessoComPrazo[] {
  return dados
    .filter((processo) => {
      const inicio = processo[dataInicio] as string | null
      const fim = processo[dataFim] as string | null

      return Boolean(inicio?.trim()) && Boolean(fim?.trim())
    })
    .map((processo) => {
      const inicio = processo[dataInicio] as string | null
      const fim = processo[dataFim] as string | null

      const modal = identificarModal(processo.modal)

      const calendarioSelecionado =
        'diasConsiderados' in calendario
          ? calendario
          : modal
            ? calendario[modal]
            : calendarioPadrao

      const horas = calcularHorasUteis(
        inicio,
        fim,
        calendarioSelecionado,
      )

      const dias = Number((horas / 24).toFixed(2))

      let farol: StatusPrazo = 'Pendente'

      if (inicio && modal) {
        farol = classificarPrazoPorHoras(
          horas,
          slaPorModal[modal],
        )
      }

      return {
        ...processo,
        horas,
        dias,
        farol,
      }
    })
}

export function calcularProcessos(
  dados: ProcessoImportacao[],
  dataInicio: keyof ProcessoImportacao,
  dataFim: keyof ProcessoImportacao,
  slaPorModal: ConfiguracaoSla,
  calendario: CalendarioOperacional | Record<Modal, CalendarioOperacional> = calendarioPadrao,
): ProcessoComPrazo[] {
  return dados
    .filter((processo) => {
      if (isProcessoFinalizadoOuCancelado(processo.status)) {
        return false
      }

      const inicio = processo[dataInicio] as string | null
      const fim = processo[dataFim] as string | null

      return Boolean(inicio?.trim()) && !fim?.trim()
    })
    .map((processo) => {
      const inicio = processo[dataInicio] as string | null
      const fim = processo[dataFim] as string | null

      const modal = identificarModal(processo.modal)

      const calendarioSelecionado =
        'diasConsiderados' in calendario
          ? calendario
          : modal
            ? calendario[modal]
            : calendarioPadrao

      const horas = calcularHorasUteis(
        inicio,
        fim,
        calendarioSelecionado,
      )

      const dias = Number((horas / 24).toFixed(2))

      let farol: StatusPrazo = 'Pendente'

      if (inicio && modal) {
        farol = classificarPrazoPorHoras(
          horas,
          slaPorModal[modal],
        )
      }

      return {
        ...processo,
        horas,
        dias,
        farol,
      }
    })
}

export function calcularVencimentoArmazenagem(
  dados: ProcessoImportacao[],
  slaPorModal: ConfiguracaoSla,
): ProcessoComPrazo[] {
  const hoje = startOfDay(new Date())

  return dados
    .filter((processo) => {
      if (isProcessoFinalizadoOuCancelado(processo.status)) {
        return false
      }

      if (processo.data_saida_recinto?.trim()) {
        return false
      }

      return Boolean(processo.data_vencimento_armazenagem?.trim())
    })
    .map((processo) => {
      const vencimento = converterData(
        processo.data_vencimento_armazenagem ?? null,
      )

      const modal = identificarModal(processo.modal)

      let horas = 0
      let dias = 0
      let farol: StatusPrazo = 'Pendente'

      if (vencimento && modal) {
        const dataVencimento = startOfDay(vencimento)

        const diferencaMs = differenceInMilliseconds(
          dataVencimento,
          hoje,
        )

        dias = Number(
          (diferencaMs / (1000 * 60 * 60 * 24)).toFixed(2),
        )

        horas = Number((dias * 24).toFixed(2))

        const faixas = slaPorModal[modal]
        const { verdeAteHoras, atencaoAteHoras, alertaAteHoras } = faixas

        if (dias < 0) {
          farol = 'Atraso'
        } else if (horas <= verdeAteHoras) {
          farol = 'Alerta'
        } else if (horas <= atencaoAteHoras) {
          farol = 'Atenção'
        } else if (horas <= alertaAteHoras) {
          farol = 'Alerta'
        } else {
          farol = 'Dentro do Prazo'
        }
      }

      return {
        ...processo,
        horas,
        dias,
        farol,
      }
    })
}