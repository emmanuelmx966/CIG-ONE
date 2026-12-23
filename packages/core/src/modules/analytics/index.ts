/** Módulo 38 — Análisis de Datos y Predictivo. */
import { L } from '../helpers.ts'
import { dtF, entity, enumF, fkF, intF, module } from '../helpers.ts'

const forecastRuns = entity(
  'forecast-runs',
  'forecast_runs',
  L('Ejecuciones de pronóstico', 'Forecast runs'),
  'analytics',
  'plant',
  [
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { listVisible: true }),
    enumF('method', L('Método', 'Method'), ['moving_average', 'linear_trend'], {
      required: true,
      listVisible: true,
    }),
    intF('horizon', L('Horizonte (períodos)', 'Horizon (periods)'), { required: true, min: 1, max: 52 }),
    dtF('computed_at', L('Calculado el', 'Computed at'), { readOnly: true, listVisible: true }),
  ],
  { defaultSortField: 'computed_at', defaultSortDir: 'desc', readOnly: true },
)

export const analyticsModule = module(
  'analytics',
  L('Análisis de Datos y Predictivo', 'Data and Predictive Analytics'),
  L(
    'Pronósticos de demanda por artículo con media móvil y tendencia lineal sobre el histórico de ventas.',
    'Demand forecasts per item with moving average and linear trend over the sales history.',
  ),
  'platform',
  'line-chart',
  [forecastRuns],
  ['read', 'write'],
)
