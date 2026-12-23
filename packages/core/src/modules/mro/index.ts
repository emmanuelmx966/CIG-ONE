/** Módulo 35 — Gestión de Repuestos (MRO). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, module, notesF, qty, str } from '../helpers.ts'

const mroRequests = entity(
  'mro-requests',
  'mro_requests',
  L('Solicitudes de repuestos', 'Spare part requests'),
  'mro',
  'plant',
  [
    codeF(),
    fkF('item_id', L('Repuesto', 'Spare part'), 'items', 'code', { required: true, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    str('requester', L('Solicitante', 'Requester'), { required: true, maxLength: 200, listVisible: true }),
    dateF('needed_by', L('Necesario el', 'Needed by'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['requested', 'approved', 'fulfilled', 'rejected'], {
      defaultValue: 'requested',
      listVisible: true,
    }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'requested',
      transitions: [
        { from: 'requested', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'requested', to: 'rejected', permission: 'approve', label: L('Rechazar', 'Reject') },
        { from: 'approved', to: 'fulfilled', label: L('Entregar', 'Fulfill') },
      ],
    },
  },
)

export const mroModule = module(
  'mro',
  L('Gestión de Repuestos (MRO)', 'Spare Parts Management (MRO)'),
  L(
    'Solicitudes de repuestos de mantenimiento por planta con aprobación y entrega.',
    'Maintenance spare part requests per plant with approval and fulfillment.',
  ),
  'maintenance',
  'settings-2',
  [mroRequests],
)
