/** Módulo 31 — Salud, Seguridad y Medio Ambiente (EHS). */
import { L } from '../helpers.ts'
import { codeF, dtF, entity, enumF, module, str, text } from '../helpers.ts'

const ehsIncidents = entity(
  'ehs-incidents',
  'ehs_incidents',
  L('Incidentes EHS', 'EHS incidents'),
  'ehs',
  'plant',
  [
    codeF(),
    enumF('incident_type', L('Tipo', 'Type'), ['accident', 'near_miss', 'environmental', 'occupational'], {
      required: true,
      listVisible: true,
    }),
    dtF('occurred_at', L('Ocurrió el', 'Occurred at'), { required: true, listVisible: true }),
    enumF('severity', L('Severidad', 'Severity'), ['low', 'medium', 'high', 'critical'], {
      required: true,
      listVisible: true,
    }),
    str('reported_by', L('Reportado por', 'Reported by'), { required: true, maxLength: 200 }),
    text('description', L('Descripción', 'Description')),
    text('corrective_action', L('Acción correctiva', 'Corrective action')),
    enumF('status', L('Estado', 'Status'), ['reported', 'investigation', 'closed'], {
      defaultValue: 'reported',
      listVisible: true,
    }),
  ],
  { defaultSortField: 'occurred_at', defaultSortDir: 'desc', workflow: {
    initial: 'reported',
    transitions: [
      { from: 'reported', to: 'investigation', label: L('Investigar', 'Investigate') },
      { from: 'investigation', to: 'closed', permission: 'approve', label: L('Cerrar', 'Close') },
    ],
  } },
)

export const ehsModule = module(
  'ehs',
  L('Salud, Seguridad y Medio Ambiente (EHS)', 'Health, Safety and Environment (EHS)'),
  L(
    'Incidentes de seguridad y medio ambiente por planta: accidentes, casi-accidentes, con investigación y cierre.',
    'Safety and environmental incidents per plant: accidents, near misses, with investigation and closure.',
  ),
  'quality',
  'shield-alert',
  [ehsIncidents],
)
