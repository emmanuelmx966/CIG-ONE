/** Módulo 20 — Facturación y Entrega. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, money, module, str } from '../helpers.ts'

const deliveries = entity(
  'deliveries',
  'deliveries',
  L('Entregas', 'Deliveries'),
  'billing',
  'plant',
  [
    codeF(),
    fkF('sales_order_id', L('Pedido de venta', 'Sales order'), 'sales-orders', 'code', {
      listVisible: true,
    }),
    fkF('customer_id', L('Cliente', 'Customer'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('delivery_date', L('Fecha de entrega', 'Delivery date'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['planned', 'in_transit', 'delivered', 'cancelled'], {
      defaultValue: 'planned',
      listVisible: true,
    }),
    fkF('carrier_id', L('Transportista', 'Carrier'), 'business-partners', 'code'),
    str('tracking_no', L('Rastreo', 'Tracking'), { maxLength: 60 }),
  ],
  {
    workflow: {
      initial: 'planned',
      transitions: [
        { from: 'planned', to: 'in_transit', label: L('En tránsito', 'In transit') },
        { from: 'in_transit', to: 'delivered', label: L('Entregado', 'Delivered') },
        { from: 'planned', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

const creditNotes = entity(
  'credit-notes',
  'credit_notes',
  L('Notas de crédito', 'Credit notes'),
  'billing',
  'company',
  [
    codeF(),
    fkF('customer_id', L('Cliente', 'Customer'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    str('reason', L('Motivo', 'Reason'), { required: true, maxLength: 200, listVisible: true }),
    money('amount', L('Importe', 'Amount'), { required: true, listVisible: true }),
    dateF('issue_date', L('Fecha de emisión', 'Issue date'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'issued', 'applied'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'issued', permission: 'approve', label: L('Emitir', 'Issue') },
        { from: 'issued', to: 'applied', label: L('Aplicar', 'Apply') },
      ],
    },
  },
)

export const billingModule = module(
  'billing',
  L('Facturación y Entrega', 'Billing and Delivery'),
  L(
    'Entregas a clientes vinculadas a pedidos y notas de crédito para devoluciones y ajustes.',
    'Customer deliveries linked to orders and credit notes for returns and adjustments.',
  ),
  'sales',
  'package-check',
  [deliveries, creditNotes],
)
