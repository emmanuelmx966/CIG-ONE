/** Módulo 2 — Ingeniería de Producción / PLM (BOM, rutas, control de cambios). */
import { L } from '../helpers.ts'
import { codeF, dateF, dec, entity, enumF, fkF, intF, module, nameF, notesF, pct, qty, str, text } from '../helpers.ts'

const boms = entity(
  'boms',
  'boms',
  L('Listas de materiales (BOM)', 'Bills of materials (BOM)'),
  'plm',
  'company',
  [
    codeF(),
    nameF(),
    fkF('item_id', L('Artículo terminado', 'Finished item'), 'items', 'code', {
      required: true,
      listVisible: true,
    }),
    intF('version', L('Versión', 'Version'), { required: true, defaultValue: 1, min: 1 }),
    enumF('status', L('Estado', 'Status'), ['draft', 'released', 'obsolete'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    dateF('effective_from', L('Vigente desde', 'Effective from')),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'released', permission: 'approve', label: L('Liberar', 'Release') },
        { from: 'released', to: 'obsolete', permission: 'approve', label: L('Obsoletar', 'Obsolete') },
      ],
    },
  },
)

const bomLines = entity(
  'bom-lines',
  'bom_lines',
  L('Líneas de BOM', 'BOM lines'),
  'plm',
  'none',
  [
    fkF('bom_id', L('BOM', 'BOM'), 'boms', 'code', { required: true, listVisible: true }),
    fkF('item_id', L('Componente', 'Component'), 'items', 'code', { required: true, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    pct('scrap_pct', L('% Merma', 'Scrap %')),
    intF('position', L('Posición', 'Position')),
  ],
)

const routings = entity(
  'routings',
  'routings',
  L('Rutas de fabricación', 'Routings'),
  'plm',
  'company',
  [
    codeF(),
    nameF(),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true }),
    intF('version', L('Versión', 'Version'), { required: true, defaultValue: 1, min: 1 }),
    enumF('status', L('Estado', 'Status'), ['draft', 'released', 'obsolete'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'released', permission: 'approve', label: L('Liberar', 'Release') },
        { from: 'released', to: 'obsolete', permission: 'approve', label: L('Obsoletar', 'Obsolete') },
      ],
    },
  },
)

const routingOperations = entity(
  'routing-operations',
  'routing_operations',
  L('Operaciones de ruta', 'Routing operations'),
  'plm',
  'none',
  [
    fkF('routing_id', L('Ruta', 'Routing'), 'routings', 'code', { required: true, listVisible: true }),
    intF('position', L('Posición', 'Position'), { required: true }),
    str('name', L('Operación', 'Operation'), { required: true, listVisible: true }),
    str('work_center', L('Centro de trabajo', 'Work center'), { maxLength: 60 }),
    dec('setup_minutes', L('Preparación (min)', 'Setup (min)'), [10, 2]),
    dec('run_minutes_per_unit', L('Ejecución (min/unidad)', 'Run (min/unit)'), [10, 2]),
  ],
)

const engineeringChanges = entity(
  'engineering-changes',
  'engineering_change_requests',
  L('Cambios de ingeniería', 'Engineering changes'),
  'plm',
  'company',
  [
    codeF(),
    str('title', L('Título', 'Title'), { required: true, listVisible: true }),
    text('description', L('Descripción', 'Description')),
    enumF('status', L('Estado', 'Status'), ['draft', 'review', 'approved', 'implemented', 'rejected'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    str('requested_by', L('Solicitado por', 'Requested by'), { required: true, maxLength: 200 }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'review', label: L('A revisión', 'To review') },
        { from: 'review', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'review', to: 'rejected', permission: 'approve', label: L('Rechazar', 'Reject') },
        { from: 'approved', to: 'implemented', label: L('Implementar', 'Implement') },
      ],
    },
  },
)

export const plmModule = module(
  'plm',
  L('Ingeniería de Producción / PLM', 'Production Engineering / PLM'),
  L(
    'Maestro de ingeniería: listas de materiales, rutas de fabricación y control de cambios de ingeniería.',
    'Engineering master data: bills of materials, routings and engineering change control.',
  ),
  'manufacturing',
  'drafting-compass',
  [boms, bomLines, routings, routingOperations, engineeringChanges],
)
