/** Módulo 4 — Control de Taller (Shop Floor). */
import { L } from '../helpers.ts'
import { dec, entity, enumF, fkF, intF, module, str } from '../helpers.ts'

const productionOperations = entity(
  'production-operations',
  'production_order_operations',
  L('Operaciones de taller', 'Shop floor operations'),
  'shop-floor',
  'plant',
  [
    fkF('production_order_id', L('Orden de fabricación', 'Production order'), 'production-orders', 'code', {
      required: true,
      listVisible: true,
    }),
    intF('position', L('Posición', 'Position'), { required: true }),
    str('name', L('Operación', 'Operation'), { required: true, listVisible: true }),
    str('work_center', L('Centro de trabajo', 'Work center'), { maxLength: 60, listVisible: true }),
    dec('planned_minutes', L('Minutos planificados', 'Planned minutes'), [10, 2]),
    dec('actual_minutes', L('Minutos reales', 'Actual minutes'), [10, 2], { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['pending', 'running', 'done', 'skipped'], {
      defaultValue: 'pending',
      listVisible: true,
    }),
    str('operator', L('Operador', 'Operator'), { maxLength: 200 }),
  ],
  {
    workflow: {
      initial: 'pending',
      transitions: [
        { from: 'pending', to: 'running', label: L('Iniciar', 'Start') },
        { from: 'pending', to: 'skipped', permission: 'approve', label: L('Omitir', 'Skip') },
        { from: 'running', to: 'done', label: L('Terminar', 'Finish') },
      ],
    },
  },
)

export const shopFloorModule = module(
  'shop-floor',
  L('Control de Taller', 'Shop Floor Control'),
  L(
    'Seguimiento de operaciones en taller: inicio/fin, tiempos reales y estado por centro de trabajo.',
    'Shop floor operation tracking: start/finish, actual times and status per work center.',
  ),
  'manufacturing',
  'wrench',
  [productionOperations],
)
