/** Módulo 41 — Workflow y Automatización. */
import { L } from '../helpers.ts'
import { codeF, dtF, entity, enumF, fkF, module, nameF, str } from '../helpers.ts'

const workflowDefinitions = entity(
  'workflow-definitions',
  'workflow_definitions',
  L('Definiciones de flujo', 'Workflow definitions'),
  'workflow',
  'company',
  [
    codeF(),
    nameF(),
    str('entity', L('Entidad', 'Entity'), { required: true, maxLength: 60, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'active', 'archived'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'active', permission: 'approve', label: L('Activar', 'Activate') },
        { from: 'active', to: 'archived', permission: 'approve', label: L('Archivar', 'Archive') },
      ],
    },
  },
)

const workflowInstances = entity(
  'workflow-instances',
  'workflow_instances',
  L('Instancias de flujo', 'Workflow instances'),
  'workflow',
  'none',
  [
    fkF('workflow_definition_id', L('Flujo', 'Workflow'), 'workflow-definitions', 'code', {
      required: true,
      listVisible: true,
    }),
    str('entity', L('Entidad', 'Entity'), { required: true, maxLength: 60, listVisible: true }),
    str('entity_id', L('Id de entidad', 'Entity id'), { required: true, maxLength: 64, listVisible: true }),
    str('current_step', L('Paso actual', 'Current step'), { maxLength: 60, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['running', 'completed', 'cancelled', 'rejected'], {
      defaultValue: 'running',
      listVisible: true,
    }),
    dtF('started_at', L('Iniciado el', 'Started at'), { readOnly: true }),
    dtF('finished_at', L('Terminado el', 'Finished at')),
  ],
  { defaultSortField: 'started_at', defaultSortDir: 'desc', workflow: {
    initial: 'running',
    transitions: [
      { from: 'running', to: 'completed', label: L('Completar', 'Complete') },
      { from: 'running', to: 'cancelled', label: L('Cancelar', 'Cancel') },
      { from: 'running', to: 'rejected', permission: 'approve', label: L('Rechazar', 'Reject') },
    ],
  } },
)

export const workflowModule = module(
  'workflow',
  L('Workflow y Automatización', 'Workflow and Automation'),
  L(
    'Flujos de aprobación configurables por entidad con instancias rastreables paso a paso.',
    'Configurable approval flows per entity with step-by-step traceable instances.',
  ),
  'platform',
  'git-branch',
  [workflowDefinitions, workflowInstances],
)
