import type {
  ProcessoComPrazo,
  ProcessoImportacao,
  ColunaTabela,
} from '../../types/controle'
import { formatarDataExibicao } from '../../utils/calcularStatus'

type TabelaProcessosProps = {
  dados: ProcessoComPrazo[]
  colunas: ColunaTabela[]
  dataInicio?: keyof ProcessoImportacao
  dataFim?: keyof ProcessoImportacao
}

export const rotulosDatas: Partial<Record<keyof ProcessoImportacao, string>> = {
  data_recebimento_pedido: 'Receb. Pedido',
  data_recebimento_proforma: 'Receb. Proforma',
  data_conferencia_proforma: 'Conf. Proforma',
  data_disponibilidade: 'Disponibilidade',
  data_recebimento_documentos: 'Receb. Docs',
  data_aprovacao_documentos: 'Aprov. Docs',
  data_recebimento_draft_conhecimento: 'Receb. Draft',
  data_aprovacao_draft_conhecimento: 'Aprov. Draft',
  data_atd: 'Embarque (ATD)',
  data_recebimento_conhecimento_original: 'Receb. Original',
  data_protocolo_li: 'Protocolo LI',
  data_envio_id: 'Envio ID',
  data_emissao_li: 'Emissão LI',
  data_pagamento_gru: 'Pgto GRU',
  data_deferimento_li: 'Deferimento LI',
  data_chegada_ata: 'Chegada (ATA)',
  data_presenca: 'Presença Carga',
  data_registro_di: 'Registro DI',
  data_desembaraco: 'Desembaraço',
  data_solicitacao_danfe: 'Solic. DANFE',
  data_emissao_danfe: 'Emissão DANFE',
  data_recebimento_danfe: 'Receb. DANFE',
  data_liberacao_transporte: 'Lib. Transporte',
  data_saida_recinto: 'Saída Recinto',
  data_chegada_destino: 'Chegada Destino',
  data_entrega_fabrica: 'Entrega Fábrica',
  data_emissao_nf: 'Emissão NF',
  data_faturado: 'Faturado',
  data_devolucao_container: 'Dev. Container',
  data_inicio_demurrage: 'Início Demurrage',
  data_entrada_recinto: 'Entrada Recinto',
  data_vencimento_armazenagem: 'Venc. Armazenagem',
}

const coresStatus: Record<string, string> = {
  'Dentro do Prazo': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  Atenção: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  Alerta: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
  Atraso: 'bg-red-500/15 text-red-700 dark:text-red-400',
  Pendente: 'bg-slate-500/15 text-slate-600 dark:text-slate-400',
}

export function TabelaProcessos({
  dados,
  colunas,
  dataInicio,
  dataFim,
}: TabelaProcessosProps) {
  // Esconde a coluna de horas e injeta as colunas de datas de referência antes de Dias/Farol.
  const baseColunas = colunas.filter((coluna) => coluna.chave !== 'horas')
  const chavesExistentes = new Set(baseColunas.map((c) => c.chave))

  const colunasDatas: ColunaTabela[] = []
  if (dataInicio && !chavesExistentes.has(dataInicio)) {
    colunasDatas.push({
      chave: dataInicio,
      titulo: rotulosDatas[dataInicio] ?? String(dataInicio),
    })
  }
  if (dataFim && dataFim !== dataInicio && !chavesExistentes.has(dataFim)) {
    colunasDatas.push({
      chave: dataFim,
      titulo: rotulosDatas[dataFim] ?? String(dataFim),
    })
  }

  const idxDias = baseColunas.findIndex((c) => c.chave === 'dias')
  const colunasVisiveis =
    idxDias >= 0
      ? [
          ...baseColunas.slice(0, idxDias),
          ...colunasDatas,
          ...baseColunas.slice(idxDias),
        ]
      : [...baseColunas, ...colunasDatas]

  return (
    <div className="mt-5 border-t border-slate-200 pt-5 dark:border-[#1E293B]">
      {/* Área com rolagem independente */}
      <div className="max-h-[420px] overflow-auto rounded-lg border border-slate-200 dark:border-[#1E293B]">
        <table className="w-full min-w-[1200px] border-separate border-spacing-0 text-left text-xs">
          <thead>
            <tr>
              {colunasVisiveis.map((coluna) => (
                <th
                  key={coluna.chave}
                  className="sticky top-0 z-10 border-b border-slate-200 bg-[#07519A] px-3 py-3 font-semibold whitespace-nowrap text-white dark:border-[#26334D] dark:bg-[#1E293B] dark:text-slate-200"
                >
                  {coluna.titulo}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-[#1E293B]">
            {dados.map((processo, index) => (
              <tr
                key={`${processo.numero_processo}-${processo.referencia_cliente}-${index}`}
                className="bg-white text-slate-700 transition hover:bg-blue-50/50 dark:bg-[#151D2F] dark:text-slate-200 dark:hover:bg-[#1E293B]/70"
              >
                {colunasVisiveis.map((coluna) => {
                  const valor = processo[coluna.chave]
                  const ehStatus = coluna.chave === 'farol'
                  const ehData = String(coluna.chave).startsWith('data_')

                  let valorExibido: string | number = '-'
                  if (coluna.chave === 'dias' && valor !== null && valor !== undefined) {
                    valorExibido = Math.round(Number(valor))
                  } else if (ehData) {
                    valorExibido = formatarDataExibicao(
                      valor as string | null | undefined,
                    )
                  } else if (valor !== null && valor !== undefined && String(valor).trim() !== '') {
                    valorExibido = String(valor)
                  }

                  return (
                    <td
                      key={coluna.chave}
                      className="border-b border-slate-100 px-3 py-2.5 whitespace-nowrap dark:border-[#1E293B]"
                    >
                      {ehStatus ? (
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            coresStatus[String(valor)] ??
                            'bg-slate-500/15 text-slate-500'
                          }`}
                        >
                          {String(valor ?? '-')}
                        </span>
                      ) : (
                        valorExibido
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}

            {dados.length === 0 && (
              <tr>
                <td
                  colSpan={colunasVisiveis.length}
                  className="bg-white py-10 text-center text-slate-400 dark:bg-[#151D2F] dark:text-slate-500"
                >
                  Nenhum processo encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
