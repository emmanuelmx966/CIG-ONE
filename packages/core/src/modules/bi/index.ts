/** Módulo 37 — Business Intelligence / Dashboards. */
import { L } from '../helpers.ts'
import { entity, intF, module, str } from '../helpers.ts'

const dashboardWidgets = entity(
  'dashboard-widgets',
  'dashboard_widgets',
  L('Widgets de panel', 'Dashboard widgets'),
  'bi',
  'none',
  [
    str('widget_type', L('Tipo de widget', 'Widget type'), { required: true, maxLength: 40, listVisible: true }),
    str('title', L('Título', 'Title'), { required: true, maxLength: 100, listVisible: true }),
    intF('position', L('Posición', 'Position'), { required: true }),
  ],
  { defaultSortField: 'position', readOnly: true },
)

export const biModule = module(
  'bi',
  L('Business Intelligence / Dashboards', 'Business Intelligence / Dashboards'),
  L(
    'Panel con indicadores por planta: ventas, inventario, producción, calidad y finanzas en tiempo real.',
    'Dashboard with per-plant KPIs: sales, inventory, production, quality and finance in real time.',
  ),
  'platform',
  'bar-chart-3',
  [dashboardWidgets],
  ['read'],
)
