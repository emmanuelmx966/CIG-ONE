/** Módulo 24 — Reclutamiento y Selección. */
import { L } from '../helpers.ts'
import { codeF, dateF, emailF, entity, enumF, fkF, intF, module, str, text } from '../helpers.ts'

const vacancies = entity(
  'vacancies',
  'vacancies',
  L('Vacantes', 'Vacancies'),
  'recruiting',
  'company',
  [
    codeF(),
    str('title', L('Puesto vacante', 'Vacant position'), { required: true, listVisible: true }),
    fkF('position_id', L('Puesto', 'Position'), 'positions', 'code'),
    intF('openings', L('Plazas', 'Openings'), { required: true, min: 1, listVisible: true }),
    dateF('opened_at', L('Abierta desde', 'Opened since'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['open', 'interviewing', 'closed'], {
      defaultValue: 'open',
      listVisible: true,
    }),
    text('description', L('Descripción', 'Description')),
  ],
  {
    workflow: {
      initial: 'open',
      transitions: [
        { from: 'open', to: 'interviewing', label: L('Entrevistar', 'Interviewing') },
        { from: 'interviewing', to: 'closed', permission: 'approve', label: L('Cerrar', 'Close') },
        { from: 'open', to: 'closed', permission: 'approve', label: L('Cerrar', 'Close') },
      ],
    },
  },
)

const candidates = entity(
  'candidates',
  'candidates',
  L('Candidatos', 'Candidates'),
  'recruiting',
  'company',
  [
    str('code', L('Código', 'Code'), { required: true, maxLength: 40, listVisible: true }),
    str('full_name', L('Nombre completo', 'Full name'), { required: true, listVisible: true }),
    emailF('email', L('Correo', 'Email'), { listVisible: true }),
    str('phone', L('Teléfono', 'Phone'), { maxLength: 30 }),
    fkF('vacancy_id', L('Vacante', 'Vacancy'), 'vacancies', 'code', { listVisible: true }),
    str('source', L('Origen', 'Source'), { maxLength: 40 }),
    enumF('status', L('Estado', 'Status'), ['new', 'screening', 'interview', 'offer', 'hired', 'rejected'], {
      defaultValue: 'new',
      listVisible: true,
    }),
    dateF('applied_at', L('Fecha de aplicación', 'Applied on'), { required: true, listVisible: true }),
    text('notes', L('Notas', 'Notes')),
  ],
  {
    workflow: {
      initial: 'new',
      transitions: [
        { from: 'new', to: 'screening', label: L('Filtrar', 'Screen') },
        { from: 'screening', to: 'interview', label: L('Entrevistar', 'Interview') },
        { from: 'interview', to: 'offer', permission: 'approve', label: L('Oferta', 'Offer') },
        { from: 'offer', to: 'hired', permission: 'approve', label: L('Contratar', 'Hire') },
        { from: 'screening', to: 'rejected', label: L('Rechazar', 'Reject') },
        { from: 'interview', to: 'rejected', label: L('Rechazar', 'Reject') },
      ],
    },
  },
)

export const recruitingModule = module(
  'recruiting',
  L('Reclutamiento y Selección', 'Recruiting and Selection'),
  L(
    'Vacantes por puesto y pipeline de candidatos desde aplicación hasta contratación.',
    'Vacancies per position and candidate pipeline from application to hiring.',
  ),
  'hr',
  'user-plus',
  [vacancies, candidates],
)
