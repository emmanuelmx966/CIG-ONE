/** Módulo 36 — Generador de Informes (PDF/CSV/Excel). */
import { L } from '../helpers.ts'
import { dtF, entity, enumF, intF, module, str } from '../helpers.ts'

const reportRuns = entity(
  'report-runs',
  'report_runs',
  L('Ejecuciones de informe', 'Report runs'),
  'reports',
  'none',
  [
    str('report_id', L('Informe', 'Report'), { required: true, maxLength: 60, listVisible: true }),
    enumF('format', L('Formato', 'Format'), ['pdf', 'csv', 'xlsx'], { required: true, listVisible: true }),
    enumF('locale', L('Idioma', 'Locale'), ['es', 'en'], { required: true, listVisible: true }),
    intF('row_count', L('Filas', 'Rows'), { min: 0, listVisible: true }),
    dtF('generated_at', L('Generado el', 'Generated at'), { readOnly: true, listVisible: true }),
  ],
  { defaultSortField: 'generated_at', defaultSortDir: 'desc', readOnly: true },
)

export const reportsModule = module(
  'reports',
  L('Generador de Informes', 'Report Generator'),
  L(
    'Informes en PDF/CSV/Excel en ambos idiomas (inventario, ventas, contable, nómina, calidad) con registro de ejecuciones.',
    'PDF/CSV/Excel reports in both languages (inventory, sales, accounting, payroll, quality) with an execution log.',
  ),
  'platform',
  'file-text',
  [reportRuns],
  ['read', 'write'],
)
