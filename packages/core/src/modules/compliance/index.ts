/** Módulo 30 — Cumplimiento Normativo (ISO, etc.). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, module, nameF, str, text } from '../helpers.ts'

const complianceItems = entity(
  'compliance-items',
  'compliance_items',
  L('Requisitos normativos', 'Compliance requirements'),
  'compliance',
  'company',
  [
    codeF(),
    str('standard', L('Norma', 'Standard'), { required: true, maxLength: 20, listVisible: true }),
    nameF(),
    enumF('status', L('Estado', 'Status'), ['compliant', 'gap', 'in_progress', 'not_applicable'], {
      required: true,
      defaultValue: 'gap',
      listVisible: true,
    }),
    dateF('last_review', L('Última revisión', 'Last review'), { listVisible: true }),
    dateF('next_review', L('Próxima revisión', 'Next review'), { listVisible: true }),
    str('responsible', L('Responsable', 'Responsible'), { maxLength: 200 }),
    text('description', L('Descripción', 'Description')),
  ],
)

export const complianceModule = module(
  'compliance',
  L('Cumplimiento Normativo', 'Regulatory Compliance'),
  L(
    'Requisitos de normas (ISO 9001, ISO 14001, etc.) con estado de cumplimiento y calendario de revisiones.',
    'Requirements of standards (ISO 9001, ISO 14001, etc.) with compliance status and review calendar.',
  ),
  'quality',
  'scale',
  [complianceItems],
)
