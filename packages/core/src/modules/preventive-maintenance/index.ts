/** Módulo 32 — Mantenimiento Preventivo (PM). */
import { L } from '../helpers.ts'
import { codeF, dateF, dec, entity, enumF, module, nameF, notesF, str, text } from '../helpers.ts'

const maintenancePlans = entity(
  'maintenance-plans',
  'maintenance_plans',
  L('Planes de mantenimiento', 'Maintenance plans'),
  'preventive-maintenance',
  'plant',
  [
    codeF(),
    nameF(),
    str('equipment', L('Equipo', 'Equipment'), { required: true, maxLength: 100, listVisible: true }),
    enumF('frequency', L('Frecuencia', 'Frequency'), [
      'daily',
      'weekly',
      'monthly',
      'quarterly',
      'yearly',
    ], { required: true, listVisible: true }),
    dateF('last_done', L('Última ejecución', 'Last done'), { listVisible: true }),
    dateF('next_due', L('Próxima', 'Next due'), { listVisible: true }),
    dec('estimated_hours', L('Horas estimadas', 'Estimated hours'), [7, 2]),
    enumF('status', L('Estado', 'Status'), ['active', 'paused'], { defaultValue: 'active', listVisible: true }),
    text('instructions', L('Instrucciones', 'Instructions')),
    notesF(),
  ],
)

export const preventiveMaintenanceModule = module(
  'preventive-maintenance',
  L('Mantenimiento Preventivo (PM)', 'Preventive Maintenance (PM)'),
  L(
    'Planes periódicos por equipo con última/próxima ejecución e instrucciones de trabajo.',
    'Periodic plans per equipment with last/next execution and work instructions.',
  ),
  'maintenance',
  'calendar-check',
  [maintenancePlans],
)
