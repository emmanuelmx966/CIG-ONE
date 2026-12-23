/** Módulo 15 — Contabilidad de Costos. */
import { L } from '../helpers.ts'
import { codeF, entity, fkF, isActiveF, module, nameF, pct, str } from '../helpers.ts'

const costCenters = entity(
  'cost-centers',
  'cost_centers',
  L('Centros de costo', 'Cost centers'),
  'cost-accounting',
  'company',
  [
    codeF(),
    nameF(),
    str('responsible', L('Responsable', 'Responsible'), { maxLength: 200, listVisible: true }),
    isActiveF(),
  ],
)

const costAllocations = entity(
  'cost-allocations',
  'cost_allocations',
  L('Reglas de asignación de costos', 'Cost allocation rules'),
  'cost-accounting',
  'company',
  [
    codeF(),
    fkF('from_cost_center_id', L('Centro origen', 'Source center'), 'cost-centers', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('to_cost_center_id', L('Centro destino', 'Target center'), 'cost-centers', 'code', {
      required: true,
      listVisible: true,
    }),
    pct('allocation_pct', L('% Asignación', 'Allocation %'), { required: true, listVisible: true }),
    str('basis', L('Base de asignación', 'Allocation basis'), { maxLength: 100 }),
  ],
)

export const costAccountingModule = module(
  'cost-accounting',
  L('Contabilidad de Costos', 'Cost Accounting'),
  L(
    'Centros de costo y reglas de asignación para distribuir costos indirectos entre plantas y áreas.',
    'Cost centers and allocation rules to distribute indirect costs across plants and areas.',
  ),
  'finance',
  'calculator',
  [costCenters, costAllocations],
)
