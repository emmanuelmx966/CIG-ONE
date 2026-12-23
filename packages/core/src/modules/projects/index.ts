/** Módulo 39 — Gestión de Proyectos. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, module, money, nameF, pct, str } from '../helpers.ts'

const projects = entity(
  'projects',
  'projects',
  L('Proyectos', 'Projects'),
  'projects',
  'company',
  [
    codeF(),
    nameF(),
    str('manager', L('Responsable', 'Manager'), { required: true, maxLength: 200, listVisible: true }),
    dateF('starts', L('Inicio', 'Starts'), { required: true, listVisible: true }),
    dateF('ends', L('Fin', 'Ends'), { required: true, listVisible: true }),
    money('budget', L('Presupuesto', 'Budget'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['planned', 'active', 'on_hold', 'completed', 'cancelled'], {
      defaultValue: 'planned',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'planned',
      transitions: [
        { from: 'planned', to: 'active', permission: 'approve', label: L('Activar', 'Activate') },
        { from: 'active', to: 'on_hold', label: L('En espera', 'On hold') },
        { from: 'on_hold', to: 'active', label: L('Reactivar', 'Reactivate') },
        { from: 'active', to: 'completed', permission: 'approve', label: L('Completar', 'Complete') },
        { from: 'planned', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

const projectTasks = entity(
  'project-tasks',
  'project_tasks',
  L('Tareas de proyecto', 'Project tasks'),
  'projects',
  'none',
  [
    fkF('project_id', L('Proyecto', 'Project'), 'projects', 'code', { required: true, listVisible: true }),
    codeF(),
    str('title', L('Título', 'Title'), { required: true, listVisible: true }),
    str('assignee', L('Asignado a', 'Assignee'), { maxLength: 200 }),
    dateF('starts', L('Inicio', 'Starts'), { listVisible: true }),
    dateF('due', L('Vence', 'Due'), { required: true, listVisible: true }),
    pct('progress_pct', L('% Avance', 'Progress %'), { min: 0, max: 100, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['todo', 'in_progress', 'done', 'blocked'], {
      defaultValue: 'todo',
      listVisible: true,
    }),
    intF('position', L('Posición', 'Position')),
  ],
)

export const projectsModule = module(
  'projects',
  L('Gestión de Proyectos', 'Project Management'),
  L(
    'Proyectos con presupuesto, responsable y fechas, desglosados en tareas con avance porcentual.',
    'Projects with budget, owner and dates, broken down into tasks with percent progress.',
  ),
  'platform',
  'folder-kanban',
  [projects, projectTasks],
)
