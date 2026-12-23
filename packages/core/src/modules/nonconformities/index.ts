/** Módulo 28 — Gestión de No Conformidades. */
import { L } from '../helpers.ts'
import { codeF, dateF, dtF, entity, enumF, fkF, module, str, text } from '../helpers.ts'

const nonconformities = entity(
  'nonconformities',
  'nonconformities',
  L('No conformidades', 'Nonconformities'),
  'nonconformities',
  'plant',
  [
    codeF(),
    str('title', L('Título', 'Title'), { required: true, listVisible: true }),
    text('description', L('Descripción', 'Description')),
    dtF('detected_at', L('Detectada el', 'Detected at'), { required: true, listVisible: true }),
    enumF('source', L('Origen', 'Source'), ['internal', 'customer', 'supplier', 'audit'], {
      required: true,
      listVisible: true,
    }),
    enumF('severity', L('Severidad', 'Severity'), ['low', 'medium', 'high', 'critical'], {
      required: true,
      listVisible: true,
    }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code'),
    fkF('partner_id', L('Tercero', 'Third party'), 'business-partners', 'code'),
    enumF('status', L('Estado', 'Status'), ['open', 'analysis', 'action_plan', 'resolution', 'closed'], {
      defaultValue: 'open',
      listVisible: true,
    }),
    text('root_cause', L('Causa raíz', 'Root cause')),
  ],
  {
    workflow: {
      initial: 'open',
      transitions: [
        { from: 'open', to: 'analysis', label: L('Analizar', 'Analyze') },
        { from: 'analysis', to: 'action_plan', label: L('Plan de acción', 'Action plan') },
        { from: 'action_plan', to: 'resolution', label: L('Resolver', 'Resolve') },
        { from: 'resolution', to: 'closed', permission: 'approve', label: L('Cerrar', 'Close') },
      ],
    },
  },
)

const ncActions = entity(
  'nc-actions',
  'nc_actions',
  L('Acciones', 'Actions'),
  'nonconformities',
  'none',
  [
    fkF('nonconformity_id', L('No conformidad', 'Nonconformity'), 'nonconformities', 'code', {
      required: true,
      listVisible: true,
    }),
    enumF('action_type', L('Tipo de acción', 'Action type'), ['containment', 'corrective', 'preventive'], {
      required: true,
      listVisible: true,
    }),
    text('description', L('Descripción', 'Description')),
    str('responsible', L('Responsable', 'Responsible'), { required: true, maxLength: 200 }),
    dateF('due_date', L('Fecha límite', 'Due date'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['pending', 'in_progress', 'done'], {
      defaultValue: 'pending',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'pending',
      transitions: [
        { from: 'pending', to: 'in_progress', label: L('Iniciar', 'Start') },
        { from: 'in_progress', to: 'done', permission: 'approve', label: L('Completar', 'Complete') },
      ],
    },
  },
)

export const nonconformitiesModule = module(
  'nonconformities',
  L('Gestión de No Conformidades', 'Nonconformity Management'),
  L(
    'No conformidades por severidad y origen con causa raíz, y acciones de contención/corrección/prevención.',
    'Nonconformities by severity and source with root cause, and containment/corrective/preventive actions.',
  ),
  'quality',
  'triangle-alert',
  [nonconformities, ncActions],
)
