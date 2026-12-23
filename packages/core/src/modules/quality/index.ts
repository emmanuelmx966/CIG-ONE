/** Módulo 27 — Gestión de Calidad (QM). */
import { L } from '../helpers.ts'
import { codeF, dtF, entity, enumF, fkF, intF, module, notesF, str } from '../helpers.ts'

const inspections = entity(
  'inspections',
  'inspections',
  L('Inspecciones', 'Inspections'),
  'quality',
  'plant',
  [
    codeF(),
    enumF('inspection_type', L('Tipo', 'Type'), ['incoming', 'in_process', 'final', 'audit'], {
      required: true,
      listVisible: true,
    }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { listVisible: true }),
    fkF('partner_id', L('Proveedor', 'Supplier'), 'business-partners', 'code'),
    dtF('performed_at', L('Fecha y hora', 'Performed at'), { required: true, listVisible: true }),
    str('performed_by', L('Realizada por', 'Performed by'), { required: true, maxLength: 200 }),
    enumF('result', L('Resultado', 'Result'), ['pass', 'fail', 'conditional'], {
      required: true,
      listVisible: true,
    }),
    intF('sample_size', L('Tamaño de muestra', 'Sample size'), { min: 0 }),
    intF('defects_found', L('Defectos encontrados', 'Defects found'), { min: 0, listVisible: true }),
    notesF(),
  ],
  { defaultSortField: 'performed_at', defaultSortDir: 'desc' },
)

export const qualityModule = module(
  'quality',
  L('Gestión de Calidad (QM)', 'Quality Management (QM)'),
  L(
    'Inspecciones de entrada, en proceso, finales y auditorías con resultado, muestra y defectos.',
    'Incoming, in-process, final and audit inspections with result, sample and defects.',
  ),
  'quality',
  'badge-check',
  [inspections],
)
