/** Módulo 5 — Planificación Avanzada (APS). */
import { L } from '../helpers.ts'
import { codeF, entity, enumF, intF, money, module, nameF, notesF } from '../helpers.ts'

const apsScenarios = entity(
  'aps-scenarios',
  'aps_scenarios',
  L('Escenarios APS', 'APS scenarios'),
  'aps',
  'plant',
  [
    codeF(),
    nameF(),
    enumF('constraint_strategy', L('Estrategia de restricciones', 'Constraint strategy'), [
      'bottleneck',
      'finite',
      'infinite',
    ], { required: true, listVisible: true }),
    intF('horizon_days', L('Horizonte (días)', 'Horizon (days)'), { required: true, min: 1, max: 365 }),
    money('score', L('Puntuación', 'Score'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'evaluated', 'selected'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'evaluated', label: L('Evaluar', 'Evaluate') },
        { from: 'evaluated', to: 'selected', permission: 'approve', label: L('Seleccionar', 'Select') },
      ],
    },
  },
)

export const apsModule = module(
  'aps',
  L('Planificación Avanzada (APS)', 'Advanced Planning (APS)'),
  L(
    'Escenarios de planificación avanzada con restricciones de capacidad para comparar estrategias.',
    'Constraint-based advanced planning scenarios to compare capacity strategies.',
  ),
  'manufacturing',
  'network',
  [apsScenarios],
)
