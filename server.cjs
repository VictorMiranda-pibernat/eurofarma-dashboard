const express = require('express');
const cors = require('cors');
const path = require('path');
const { BigQuery } = require('@google-cloud/bigquery');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const bigqueryProjectId = process.env.BIGQUERY_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || 'qualidade-poc';
const bigqueryLocation = process.env.BIGQUERY_LOCATION || 'southamerica-east1';
const bigqueryDatasetTable = process.env.BIGQUERY_TABLE || 'warehouse-pibernat.SPA.EUROFARMA_PROCESSOS';
const bigqueryFallbackTable = 'warehouse-pibernat.SPA.EUROFARMA_CARDS';

const bigquery = new BigQuery({ projectId: bigqueryProjectId });

// Cache em memória para não sobrecarregar o BigQuery a cada requisição
let memoryCache = {
  data: null,
  timestamp: 0,
};
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutos

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'eurofarma-dashboard',
    timestamp: new Date().toISOString(),
    bigqueryProject: bigqueryProjectId,
    table: bigqueryDatasetTable,
    fallbackTable: bigqueryFallbackTable,
  });
});

// Endpoint de Auditoria detalhada
app.get('/api/audit', async (req, res) => {
  const relatorio = {
    horario: new Date().toISOString(),
    configuracao: {
      billingProject: bigqueryProjectId,
      location: bigqueryLocation,
      tabelaPrincipal: bigqueryDatasetTable,
      tabelaFallback: bigqueryFallbackTable,
    },
    tentativaProcessosQualidadePoc: null,
    tentativaProcessosWarehousePibernat: null,
    tentativaCardsSemDeduplicacao: null,
    tentativaCardsComDeduplicacao: null,
    duplicatasEncontradasEmCards: [],
    tabelasEurofarmaExistentes: null,
    viewsEurofarmaExistentes: null,
  };

  // 0. Lista tabelas existentes em warehouse-pibernat.SPA
  try {
    const [rowsTables] = await bigquery.query({
      query: `
        SELECT table_name, table_type
        FROM \`warehouse-pibernat.SPA.INFORMATION_SCHEMA.TABLES\`
        WHERE table_name LIKE '%EUROFARMA%'
      `,
      location: bigqueryLocation,
    });
    relatorio.tabelasEurofarmaExistentes = rowsTables;
  } catch (err) {
    relatorio.tabelasEurofarmaExistentes = { erro: err.message };
  }

  // 0.1 Lista views existentes em warehouse-pibernat.SPA
  try {
    const [rowsViews] = await bigquery.query({
      query: `
        SELECT table_name, view_definition
        FROM \`warehouse-pibernat.SPA.INFORMATION_SCHEMA.VIEWS\`
        WHERE table_name LIKE '%EUROFARMA%'
      `,
      location: bigqueryLocation,
    });
    relatorio.viewsEurofarmaExistentes = rowsViews;
  } catch (err) {
    relatorio.viewsEurofarmaExistentes = { erro: err.message };
  }

  // 1. Testa EUROFARMA_PROCESSOS com job em qualidade-poc
  try {
    const [rows] = await bigquery.query({
      query: `SELECT COUNT(*) as total FROM \`${bigqueryDatasetTable}\``,
      location: bigqueryLocation,
    });
    relatorio.tentativaProcessosQualidadePoc = { status: 'sucesso', total: rows[0].total };
  } catch (err) {
    relatorio.tentativaProcessosQualidadePoc = { status: 'erro', erro: err.message };
  }

  // 2. Testa EUROFARMA_PROCESSOS com job em warehouse-pibernat
  try {
    const bqWarehouse = new BigQuery({ projectId: 'warehouse-pibernat' });
    const [rows] = await bqWarehouse.query({
      query: `SELECT COUNT(*) as total FROM \`${bigqueryDatasetTable}\``,
      location: bigqueryLocation,
    });
    relatorio.tentativaProcessosWarehousePibernat = { status: 'sucesso', total: rows[0].total };
  } catch (err) {
    relatorio.tentativaProcessosWarehousePibernat = { status: 'erro', erro: err.message };
  }

  // 3. Testa EUROFARMA_CARDS sem deduplicação
  try {
    const [rows] = await bigquery.query({
      query: `SELECT COUNT(*) as total FROM \`${bigqueryFallbackTable}\``,
      location: bigqueryLocation,
    });
    relatorio.tentativaCardsSemDeduplicacao = { status: 'sucesso', total: rows[0].total };
  } catch (err) {
    relatorio.tentativaCardsSemDeduplicacao = { status: 'erro', erro: err.message };
  }

  // 4. Testa EUROFARMA_CARDS COM a deduplicação de Victor
  try {
    const [rows] = await bigquery.query({
      query: `
        SELECT
          refer_ncia_cliente,
          refer_ncia_card,
          COUNT(*) as qtd
        FROM \`${bigqueryFallbackTable}\`
        GROUP BY refer_ncia_cliente, refer_ncia_card
        HAVING count(*) > 1
        ORDER BY qtd DESC
      `,
      location: bigqueryLocation,
    });
    relatorio.duplicatasEncontradasEmCards = rows;

    const [rowsDedup] = await bigquery.query({
      query: `
        SELECT COUNT(*) as total FROM (
          SELECT * FROM \`${bigqueryFallbackTable}\` AS t
          QUALIFY
            NULLIF(TRIM(refer_ncia_card), '') IS NULL
            OR ROW_NUMBER() OVER (
              PARTITION BY
                TRIM(refer_ncia_cliente),
                TRIM(refer_ncia_card)
              ORDER BY TO_JSON_STRING(t)
            ) = 1
        )
      `,
      location: bigqueryLocation,
    });
    relatorio.tentativaCardsComDeduplicacao = { status: 'sucesso', total: rowsDedup[0].total };
  } catch (err) {
    relatorio.tentativaCardsComDeduplicacao = { status: 'erro', erro: err.message };
  }

  res.json(relatorio);
});

app.get('/api/processos', async (req, res) => {
  const forceRefresh = req.query.refresh === 'true';
  const now = Date.now();

  if (!forceRefresh && memoryCache.data && now - memoryCache.timestamp < CACHE_TTL_MS) {
    return res.json({
      origem: 'cache',
      total: memoryCache.data.length,
      atualizadoEm: new Date(memoryCache.timestamp).toISOString(),
      dados: memoryCache.data,
    });
  }

  // 1. Query principal (EUROFARMA_PROCESSOS)
  const queryProcessos = `
    SELECT
      COALESCE(STATUS_PROCESSO, 'Pendente') AS status,
      COALESCE(REFERENCIA_CLIENTE, '') AS referencia_cliente,
      COALESCE(
        NULLIF(REFERENCIA_PIBERNAT, ''),
        NULLIF(REFERENCIA_CLIENTE, ''),
        'S/N'
      ) AS numero_processo,

      COALESCE(RESPONSAVEL, 'Não informado') AS responsavel,
      COALESCE(PLANTA_IMPORTADOR, 'Não informada') AS planta,
      COALESCE(CATEGORIA, 'Geral') AS categoria,
      COALESCE(
        NULLIF(EXPORTADOR, ''),
        NULLIF(NOME_EXPORTADOR, ''),
        'Não informado'
      ) AS exportador,
      COALESCE(MODAL, 'Não informado') AS modal,

      CAST(NULL AS BOOL) AS possui_li,
      CAST(NULL AS STRING) AS data_recebimento_pedido,
      CAST(NULL AS STRING) AS data_recebimento_proforma,
      CAST(NULL AS STRING) AS data_conferencia_proforma,

      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', CARGA_DISPONIVEL) AS data_disponibilidade,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DOCUMENTOS_RECEBIDOS) AS data_recebimento_documentos,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', APROVACAO_COPIA_DOCUMENTOS) AS data_aprovacao_documentos,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', RECEBIMENTO_DRAFT_BL) AS data_recebimento_draft_conhecimento,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', APROVACAO_DRAFT_BL) AS data_aprovacao_draft_conhecimento,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_EFETIVA_EMBARQUE) AS data_atd,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', CONHECIMENTO_EMBARQUE) AS data_recebimento_conhecimento_original,

      CAST(NULL AS STRING) AS data_protocolo_li,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', ENVIO_INSTRUCAO_DESEMBARACO) AS data_envio_id,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_REALIZADA_IM0068_DATA_EMISSAO_LI) AS data_emissao_li,
      CAST(NULL AS STRING) AS data_pagamento_gru,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_REALIZADA_IM0079_DEFERIMENTO_LI) AS data_deferimento_li,

      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_DE_CHEGADA_CARGA) AS data_chegada_ata,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', PRESENCA_CARGA) AS data_presenca,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_REGISTRO_DI) AS data_registro_di,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_DESEMBARACO) AS data_desembaraco,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_SOLICITACAO_DANFE) AS data_solicitacao_danfe,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_EMISSAO_DANFE) AS data_emissao_danfe,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_RECEBIMENTO_DANFE) AS data_recebimento_danfe,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', LIBERACAO_CARGA) AS data_liberacao_transporte,

      COALESCE(STATUS_LIBERACAO_CARGA, '') AS status_liberacao_carga,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', SAIDA_RECINTO) AS data_saida_recinto,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', CHEGADA_DESTINO) AS data_chegada_destino,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_ENTREGA_PLANTA) AS data_entrega_fabrica,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DATA_EMISSAO_NFSE) AS data_emissao_nf,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', DEVOLUCAO_EQUIPAMENTO) AS data_devolucao_container,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', VENCIMENTO_ARMAZENAGEM) AS data_vencimento_armazenagem,

      FREE_TIME_DEMURRAGE AS free_time_demurrage,
      REFERENCIA_PIBERNAT AS referencia_pibernat,
      RESPONSAVEL_ABERTURA AS responsavel_abertura,
      STATUS_EMBARQUE AS status_embarque,
      NOME_EXPORTADOR AS nome_exportador,
      IMPORTADOR AS importador,
      RECINTO_ALFANDEGADO AS recinto_alfandegado,
      PARAMETRIZACAO AS parametrizacao,

      CAST(NULL AS STRING) AS data_faturado,
      CAST(NULL AS STRING) AS data_inicio_demurrage,
      CAST(NULL AS FLOAT64) AS valor_demurrage_usd,
      CAST(NULL AS STRING) AS data_entrada_recinto
    FROM \`${bigqueryDatasetTable}\` AS t
    QUALIFY
      NULLIF(TRIM(REFERENCIA_PIBERNAT), '') IS NULL
      OR ROW_NUMBER() OVER (
        PARTITION BY
          TRIM(REFERENCIA_CLIENTE),
          TRIM(REFERENCIA_PIBERNAT)
        ORDER BY TO_JSON_STRING(t)
      ) = 1
  `;

  // 2. Query fallback (EUROFARMA_CARDS) COM DEDUPLICAÇÃO
  const queryFallback = `
    SELECT
      COALESCE(current_phase, 'Pendente') as status,
      COALESCE(refer_ncia_cliente, '') as referencia_cliente,
      COALESCE(refer_ncia_card, CAST(card_id AS STRING), refer_ncia_cliente, 'S/N') as numero_processo,
      COALESCE(respons_vel, 'Não informado') as responsavel,
      COALESCE(planta_do_importador, 'Não informada') as planta,
      COALESCE(categoria, 'Geral') as categoria,
      COALESCE(NULLIF(exportador, ''), NULLIF(nome_do_exportador, ''), 'Não informado') as exportador,
      COALESCE(modal, 'Marítimo') as modal,
      CASE WHEN LOWER(COALESCE(tem_li, '')) IN ('sim', 'yes', 'true', '1') THEN TRUE ELSE FALSE END as possui_li,

      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_da_solicita_o) as data_recebimento_pedido,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', recebimento_de_proforma) as data_recebimento_proforma,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', conferencia_de_proforma) as data_conferencia_proforma,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', COALESCE(carga_dispon_vel_na_origem_ajustada_1, carga_dispon_vel_na_origem_1, previs_o_de_disponibilidade_da_carga)) as data_disponibilidade,

      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', recebimento_de_c_pia_de_documentos_1) as data_recebimento_documentos,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', aprova_o_de_c_pia_de_documentos_1) as data_aprovacao_documentos,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', recebimento_draft_bl_1) as data_recebimento_draft_conhecimento,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', aprova_o_draft_bl_1) as data_aprovacao_draft_conhecimento,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_efetiva_de_embarque_1) as data_atd,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', COALESCE(conhecimento_de_embarque_assinado_1, emiss_o_de_conhecimento_de_embarque_1, documentos_recebidos_1)) as data_recebimento_conhecimento_original,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_do_protocolo_li_1) as data_protocolo_li,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_envio_instru_o_de_embarque_1) as data_envio_id,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_emiss_o_li_1) as data_emissao_li,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_registro_li_1) as data_pagamento_gru,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', autoriza_o_de_embarque_li_pr) as data_deferimento_li,

      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_chegada_da_carga) as data_chegada_ata,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', presen_a_da_carga) as data_presenca,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_registro_di) as data_registro_di,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_do_desembara_o) as data_desembaraco,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_solicita_o_de_danfe) as data_solicitacao_danfe,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_da_emiss_o_danfe) as data_emissao_danfe,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_do_recebimento_danfe) as data_recebimento_danfe,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', libera_o_da_carga) as data_liberacao_transporte,

      COALESCE(status_de_libera_o_da_carga, '') as status_liberacao_carga,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', sa_da_do_recinto) as data_saida_recinto,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', chegada_no_destino) as data_chegada_destino,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_entrega_na_planta) as data_entrega_fabrica,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', data_de_emiss_o_nfse) as data_emissao_nf,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', COALESCE(data_devolu_o_container_1, devolu_o_do_equipamento)) as data_devolucao_container,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', vencimento_de_armazenagem) as data_vencimento_armazenagem,

      free_time_demurrage_1 as free_time_demurrage,
      refer_ncia_card as referencia_pibernat,
      respons_vel_abertura as responsavel_abertura,
      current_phase as status_embarque,
      nome_do_exportador as nome_exportador,
      importador_restored as importador,
      COALESCE(chegada_da_carga_no_eadi, presen_a_da_carga_no_eadi) as recinto_alfandegado,
      data_parametriza_o as parametrizacao,

      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', faturado) as data_faturado,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', limite_de_devolu_o_cntr) as data_inicio_demurrage,
      SAFE_CAST(REGEXP_REPLACE(valor_di_ria_demurrage_usd_1, r'[^0-9.]', '') AS FLOAT64) as valor_demurrage_usd,
      FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%S', COALESCE(chegada_da_carga_no_eadi, presen_a_da_carga_no_eadi, data_de_recebimento_do_armaz_m)) as data_entrada_recinto
    FROM \`${bigqueryFallbackTable}\` AS t
    QUALIFY
      NULLIF(TRIM(refer_ncia_card), '') IS NULL
      OR ROW_NUMBER() OVER (
        PARTITION BY
          TRIM(refer_ncia_cliente),
          TRIM(refer_ncia_card)
        ORDER BY TO_JSON_STRING(t)
      ) = 1
  `;

  try {
    let rows;
    let tabelaUsada = bigqueryDatasetTable;

    try {
      const [res] = await bigquery.query({
        query: queryProcessos,
        location: bigqueryLocation,
      });
      rows = res;
    } catch (procErr) {
      console.warn(`[BigQuery] Falha ao consultar ${bigqueryDatasetTable} (${procErr.message}). Tentando fallback em ${bigqueryFallbackTable}...`);
      const [resFallback] = await bigquery.query({
        query: queryFallback,
        location: bigqueryLocation,
      });
      rows = resFallback;
      tabelaUsada = bigqueryFallbackTable;
    }

    memoryCache = {
      data: rows,
      timestamp: Date.now(),
    };

    res.json({
      origem: 'bigquery',
      tabela: tabelaUsada,
      total: rows.length,
      atualizadoEm: new Date(memoryCache.timestamp).toISOString(),
      dados: rows,
    });
  } catch (err) {
    console.error('Erro ao consultar BigQuery:', err);
    if (memoryCache.data) {
      return res.json({
        origem: 'cache_fallback_apos_erro',
        total: memoryCache.data.length,
        atualizadoEm: new Date(memoryCache.timestamp).toISOString(),
        aviso: 'Erro na consulta mais recente; exibindo cache anterior.',
        dados: memoryCache.data,
      });
    }
    res.status(500).json({
      erro: 'Falha ao consultar BigQuery',
      detalhes: err.message,
    });
  }
});

// Arquivos estáticos do frontend (após npm run build)
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// Fallback SPA para todas as outras rotas (compatível com Express 5)
app.use((req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[eurofarma-dashboard] Servidor rodando na porta ${PORT}`);
  console.log(`[eurofarma-dashboard] BigQuery: ${bigqueryDatasetTable} (fallback: ${bigqueryFallbackTable})`);
});
