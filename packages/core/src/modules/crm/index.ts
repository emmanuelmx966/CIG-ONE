/** Módulo 19 — CRM. */
import { L } from '../helpers.ts'
import { boolF, codeF, dateF, entity, enumF, fkF, money, module, notesF, str, text } from '../helpers.ts'

const crmOpportunities = entity(
  'crm-opportunities',
  'crm_opportunities',
  L('Oportunidades', 'Opportunities'),
  'crm',
  'company',
  [
    codeF(),
    fkF('customer_id', L('Cliente', 'Customer'), 'business-partners', 'code', { listVisible: true }),
    str('title', L('Título', 'Title'), { required: true, listVisible: true }),
    enumF('status', L('Etapa', 'Stage'), ['new', 'qualified', 'proposal', 'negotiation', 'won', 'lost'], {
      defaultValue: 'new',
      listVisible: true,
    }),
    money('value', L('Valor estimado', 'Estimated value'), { listVisible: true }),
    dateF('expected_close', L('Cierre estimado', 'Expected close'), { listVisible: true }),
    str('owner', L('Responsable', 'Owner'), { maxLength: 200 }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'new',
      transitions: [
        { from: 'new', to: 'qualified', label: L('Calificar', 'Qualify') },
        { from: 'qualified', to: 'proposal', label: L('Propuesta', 'Proposal') },
        { from: 'proposal', to: 'negotiation', label: L('Negociación', 'Negotiation') },
        { from: 'negotiation', to: 'won', permission: 'approve', label: L('Ganada', 'Won') },
        { from: 'negotiation', to: 'lost', label: L('Perdida', 'Lost') },
      ],
    },
  },
)

const crmActivities = entity(
  'crm-activities',
  'crm_activities',
  L('Actividades', 'Activities'),
  'crm',
  'company',
  [
    codeF(),
    fkF('opportunity_id', L('Oportunidad', 'Opportunity'), 'crm-opportunities', 'code', {
      listVisible: true,
    }),
    enumF('activity_type', L('Tipo', 'Type'), ['call', 'meeting', 'email', 'task', 'visit'], {
      required: true,
      listVisible: true,
    }),
    str('subject', L('Asunto', 'Subject'), { required: true, listVisible: true }),
    dateF('due_date', L('Fecha', 'Due date'), { required: true, listVisible: true }),
    boolF('done', L('Realizada', 'Done'), { defaultValue: false, listVisible: true }),
    text('notes', L('Notas', 'Notes')),
  ],
  { defaultSortField: 'due_date', defaultSortDir: 'desc' },
)

export const crmModule = module(
  'crm',
  L('CRM', 'CRM'),
  L(
    'Oportunidades comerciales con etapas de embudo y actividades de seguimiento por responsable.',
    'Sales opportunities with funnel stages and follow-up activities per owner.',
  ),
  'sales',
  'target',
  [crmOpportunities, crmActivities],
)
