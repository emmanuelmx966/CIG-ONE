/** Módulo 6 — Subcontratación. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, money, module, qty } from '../helpers.ts'

const subcontractOrders = entity(
  'subcontract-orders',
  'subcontract_orders',
  L('Órdenes de subcontratación', 'Subcontract orders'),
  'subcontracting',
  'plant',
  [
    codeF(),
    fkF('partner_id', L('Subcontratista', 'Subcontractor'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    money('unit_price', L('Precio unitario', 'Unit price'), { listVisible: true }),
    qty('received_qty', L('Cantidad recibida', 'Received quantity')),
    dateF('due_date', L('Fecha límite', 'Due date'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'sent', 'confirmed', 'received', 'cancelled'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'sent', label: L('Enviar', 'Send') },
        { from: 'sent', to: 'confirmed', label: L('Confirmar', 'Confirm') },
        { from: 'confirmed', to: 'received', permission: 'approve', label: L('Recibir', 'Receive') },
        { from: 'draft', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
        { from: 'sent', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

export const subcontractingModule = module(
  'subcontracting',
  L('Subcontratación', 'Subcontracting'),
  L(
    'Operaciones cedidas a terceros: qué, a quién, cuánto y cuándo vuelve, con precios y recepción.',
    'Outsourced operations: what, to whom, how much and when it returns, with prices and receipt.',
  ),
  'manufacturing',
  'handshake',
  [subcontractOrders],
)
