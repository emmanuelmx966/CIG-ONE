/** Módulo 11 — Planificación de la Demanda / S&OP. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, module, nameF, notesF, qty } from '../helpers.ts'

const demandForecasts = entity(
  'demand-forecasts',
  'demand_forecasts',
  L('Pronósticos de demanda', 'Demand forecasts'),
  'demand',
  'plant',
  [
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    dateF('period_start', L('Inicio de período', 'Period start'), { required: true, listVisible: true }),
    enumF('period_type', L('Tipo de período', 'Period type'), ['week', 'month'], {
      required: true,
      listVisible: true,
    }),
    qty('forecast_qty', L('Cantidad pronosticada', 'Forecast quantity'), { required: true, listVisible: true }),
    qty('actual_qty', L('Cantidad real', 'Actual quantity'), { listVisible: true }),
  ],
  { defaultSortField: 'period_start', defaultSortDir: 'desc' },
)

const sopPlans = entity(
  'sop-plans',
  'sop_plans',
  L('Planes S&OP', 'S&OP plans'),
  'demand',
  'company',
  [
    codeF(),
    nameF(),
    intF('horizon_months', L('Horizonte (meses)', 'Horizon (months)'), { required: true, min: 1, max: 60 }),
    qty('total_demand', L('Demanda total', 'Total demand'), { listVisible: true }),
    qty('total_supply', L('Oferta total', 'Total supply'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'consensus', 'approved'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'consensus', label: L('Consenso', 'Consensus') },
        { from: 'consensus', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
      ],
    },
  },
)

export const demandModule = module(
  'demand',
  L('Planificación de la Demanda / S&OP', 'Demand Planning / S&OP'),
  L(
    'Pronósticos por artículo y período, y planes de ventas y operaciones con consenso mensual.',
    'Per-item and per-period forecasts, plus sales and operations plans with monthly consensus.',
  ),
  'supply',
  'trending-up',
  [demandForecasts, sopPlans],
)
