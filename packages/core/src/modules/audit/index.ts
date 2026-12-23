/** Módulo 45 — Auditoría y Trazabilidad. */
import { L } from '../helpers.ts'
import { dtF, entity, enumF, fkF, module, str } from '../helpers.ts'

const auditLog = entity(
  'audit-log',
  'audit_log',
  L('Registro de auditoría', 'Audit log'),
  'audit',
  'none',
  [
    dtF('occurred_at', L('Fecha y hora', 'Occurred at'), { readOnly: true, listVisible: true }),
    fkF('user_id', L('Usuario', 'User'), 'users', 'email', { listVisible: true }),
    str('module_id', L('Módulo', 'Module'), { maxLength: 60, listVisible: true }),
    str('action', L('Acción', 'Action'), { maxLength: 60, listVisible: true }),
    str('entity', L('Entidad', 'Entity'), { maxLength: 60, listVisible: true }),
    str('entity_id', L('Id de entidad', 'Entity id'), { maxLength: 64, listVisible: true }),
    enumF('app', L('Aplicación', 'Application'), ['web', 'admin'], { listVisible: true }),
    str('ip', L('IP', 'IP'), { maxLength: 45 }),
  ],
  { defaultSortField: 'occurred_at', defaultSortDir: 'desc', readOnly: true },
)

export const auditModule = module(
  'audit',
  L('Auditoría y Trazabilidad', 'Audit and Traceability'),
  L(
    'Registro inmutable de toda escritura del sistema: quién, qué, cuándo, desde qué aplicación y valor anterior/posterior.',
    'Immutable log of every system write: who, what, when, from which application and before/after values.',
  ),
  'platform',
  'scroll-text',
  [auditLog],
  ['read'],
)
