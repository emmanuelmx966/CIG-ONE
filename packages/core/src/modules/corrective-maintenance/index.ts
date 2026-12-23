/** Módulo 33 — Mantenimiento Correctivo. */
import { L } from '../helpers.ts'
import { codeF, dtF, entity, enumF, intF, money, module, str, text } from '../helpers.ts'

const maintenanceWorkOrders = entity(
  'maintenance-work-orders',
  'maintenance_work_orders',
  L('Órdenes de trabajo', 'Work orders'),
  'corrective-maintenance',
  'plant',
  [
    codeF(),
    enumF('work_type', L('Tipo', 'Type'), ['corrective', 'preventive', 'improvement'], {
      required: true,
      defaultValue: 'corrective',
      listVisible: true,
    }),
    str('equipment', L('Equipo', 'Equipment'), { required: true, maxLength: 100, listVisible: true }),
    text('problem', L('Falla reportada', 'Reported problem')),
    text('solution', L('Solución aplicada', 'Applied solution')),
    str('requested_by', L('Solicitado por', 'Requested by'), { maxLength: 200 }),
    str('assigned_to', L('Asignado a', 'Assigned to'), { maxLength: 200, listVisible: true }),
    enumF('priority', L('Prioridad', 'Priority'), ['low', 'normal', 'high', 'urgent'], {
      defaultValue: 'normal',
      listVisible: true,
    }),
    enumF('status', L('Estado', 'Status'), ['open', 'assigned', 'in_progress', 'done', 'cancelled'], {
      defaultValue: 'open',
      listVisible: true,
    }),
    intF('downtime_minutes', L('Minutos de paro', 'Downtime minutes'), { min: 0 }),
    money('cost', L('Costo', 'Cost')),
    dtF('opened_at', L('Abierta el', 'Opened at'), { readOnly: true }),
    dtF('closed_at', L('Cerrada el', 'Closed at')),
  ],
  { defaultSortField: 'opened_at', defaultSortDir: 'desc', workflow: {
    initial: 'open',
    transitions: [
      { from: 'open', to: 'assigned', label: L('Asignar', 'Assign') },
      { from: 'assigned', to: 'in_progress', label: L('Iniciar', 'Start') },
      { from: 'in_progress', to: 'done', permission: 'approve', label: L('Terminar', 'Finish') },
      { from: 'open', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
    ],
  } },
)

export const correctiveMaintenanceModule = module(
  'corrective-maintenance',
  L('Mantenimiento Correctivo', 'Corrective Maintenance'),
  L(
    'Órdenes de trabajo por falla con prioridad, asignación, tiempo de paro y costo.',
    'Failure work orders with priority, assignment, downtime and cost.',
  ),
  'maintenance',
  'hammer',
  [maintenanceWorkOrders],
)
