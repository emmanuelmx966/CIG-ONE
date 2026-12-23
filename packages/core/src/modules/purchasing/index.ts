/** Módulo 7 — Compras / Abastecimiento. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, money, module, notesF, qty } from '../helpers.ts'

const purchaseOrders = entity(
  'purchase-orders',
  'purchase_orders',
  L('Órdenes de compra', 'Purchase orders'),
  'purchasing',
  'plant',
  [
    codeF(),
    fkF('partner_id', L('Proveedor', 'Supplier'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('order_date', L('Fecha de orden', 'Order date'), { required: true, listVisible: true }),
    dateF('expected_date', L('Fecha esperada', 'Expected date'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), [
      'draft',
      'approved',
      'sent',
      'partially_received',
      'received',
      'cancelled',
    ], { defaultValue: 'draft', listVisible: true }),
    money('total_amount', L('Total', 'Total'), { listVisible: true }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'approved', to: 'sent', label: L('Enviar', 'Send') },
        { from: 'sent', to: 'partially_received', label: L('Recepción parcial', 'Partial receipt') },
        { from: 'partially_received', to: 'received', permission: 'approve', label: L('Recibido', 'Received') },
        { from: 'sent', to: 'received', permission: 'approve', label: L('Recibido', 'Received') },
        { from: 'draft', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

const purchaseOrderLines = entity(
  'purchase-order-lines',
  'purchase_order_lines',
  L('Líneas de compra', 'Purchase lines'),
  'purchasing',
  'none',
  [
    fkF('purchase_order_id', L('Orden de compra', 'Purchase order'), 'purchase-orders', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    money('unit_price', L('Precio unitario', 'Unit price'), { required: true, listVisible: true }),
    qty('received_qty', L('Cantidad recibida', 'Received quantity'), { listVisible: true }),
    money('line_total', L('Total de línea', 'Line total'), { listVisible: true }),
    intF('position', L('Posición', 'Position')),
  ],
)

export const purchasingModule = module(
  'purchasing',
  L('Compras / Abastecimiento', 'Purchasing / Procurement'),
  L(
    'Órdenes de compra a proveedores con líneas, precios, recepción y aprobación.',
    'Supplier purchase orders with lines, prices, receipt and approval.',
  ),
  'supply',
  'shopping-cart',
  [purchaseOrders, purchaseOrderLines],
)
