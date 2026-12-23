/** Módulo 18 — Gestión de Pedidos de Venta. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, money, module, notesF, pct, qty } from '../helpers.ts'

const salesOrders = entity(
  'sales-orders',
  'sales_orders',
  L('Pedidos de venta', 'Sales orders'),
  'sales-orders',
  'plant',
  [
    codeF(),
    fkF('customer_id', L('Cliente', 'Customer'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('order_date', L('Fecha de pedido', 'Order date'), { required: true, listVisible: true }),
    dateF('expected_date', L('Fecha esperada', 'Expected date'), { listVisible: true }),
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', {
      required: true,
      key: 'code',
      listVisible: true,
    }),
    money('total_amount', L('Total', 'Total'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'approved', 'confirmed', 'shipped', 'invoiced', 'cancelled'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    enumF('priority', L('Prioridad', 'Priority'), ['low', 'normal', 'high'], { defaultValue: 'normal' }),
    notesF(),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'approved', to: 'confirmed', label: L('Confirmar', 'Confirm') },
        { from: 'confirmed', to: 'shipped', label: L('Enviar', 'Ship') },
        { from: 'shipped', to: 'invoiced', label: L('Facturar', 'Invoice') },
        { from: 'draft', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

const salesOrderLines = entity(
  'sales-order-lines',
  'sales_order_lines',
  L('Líneas de pedido', 'Order lines'),
  'sales-orders',
  'none',
  [
    fkF('order_id', L('Pedido', 'Order'), 'sales-orders', 'code', { required: true, listVisible: true }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    money('unit_price', L('Precio unitario', 'Unit price'), { required: true, listVisible: true }),
    pct('discount_pct', L('% Descuento', 'Discount %')),
    money('line_total', L('Total de línea', 'Line total'), { listVisible: true }),
    intF('position', L('Posición', 'Position')),
  ],
)

export const salesOrdersModule = module(
  'sales-orders',
  L('Gestión de Pedidos de Venta', 'Sales Order Management'),
  L(
    'Pedidos de clientes por planta con líneas, descuentos, prioridad y flujo hasta facturación.',
    'Customer orders per plant with lines, discounts, priority and flow through invoicing.',
  ),
  'sales',
  'clipboard-list',
  [salesOrders, salesOrderLines],
)
