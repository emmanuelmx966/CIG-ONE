/** Módulo 1 — Planificación de Producción (PP/MRP). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, module, nameF, notesF, qty, str } from '../helpers.ts'

const ppPlans = entity(
  'pp-plans',
  'pp_plans',
  L('Planes de producción', 'Production plans'),
  'production-planning',
  'plant',
  [
    codeF(),
    nameF(),
    dateF('plan_date', L('Fecha de plan', 'Plan date'), { required: true, listVisible: true }),
    intF('horizon_days', L('Horizonte (días)', 'Horizon (days)'), { required: true, min: 1, max: 365 }),
    enumF('status', L('Estado', 'Status'), ['draft', 'approved', 'closed'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    qty('demand_total', L('Demanda total', 'Total demand')),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'approved', to: 'closed', permission: 'approve', label: L('Cerrar', 'Close') },
      ],
    },
  },
)

const mrpSuggestions = entity(
  'mrp-suggestions',
  'mrp_suggestions',
  L('Sugerencias MRP', 'MRP suggestions'),
  'production-planning',
  'plant',
  [
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    enumF('action', L('Acción', 'Action'), ['buy', 'make', 'transfer'], { required: true, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    dateF('due_date', L('Fecha límite', 'Due date'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['open', 'firmed', 'dismissed'], {
      defaultValue: 'open',
      listVisible: true,
    }),
    str('source', L('Origen', 'Source'), { maxLength: 40 }),
  ],
  {
    defaultSortField: 'due_date',
    workflow: {
      initial: 'open',
      transitions: [
        { from: 'open', to: 'firmed', label: L('Confirmar', 'Firm') },
        { from: 'open', to: 'dismissed', label: L('Descartar', 'Dismiss') },
      ],
    },
  },
)

export const productionPlanningModule = module(
  'production-planning',
  L('Planificación de Producción (PP/MRP)', 'Production Planning (PP/MRP)'),
  L(
    'Planes agregados de producción y sugerencias MRP por planta: qué fabricar, comprar o transferir y cuándo.',
    'Aggregate production plans and MRP suggestions per plant: what to make, buy or transfer and when.',
  ),
  'manufacturing',
  'calendar-range',
  [ppPlans, mrpSuggestions],
)
