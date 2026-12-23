/** Módulo 13 — Cuentas por Cobrar (AR). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, money, module, pct, qty, str } from '../helpers.ts'

const currencyFk = fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', {
  required: true,
  key: 'code',
  listVisible: true,
})

const arInvoices = entity(
  'ar-invoices',
  'ar_invoices',
  L('Facturas por cobrar', 'Receivable invoices'),
  'accounts-receivable',
  'company',
  [
    codeF(),
    fkF('customer_id', L('Cliente', 'Customer'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('invoice_date', L('Fecha de factura', 'Invoice date'), { required: true, listVisible: true }),
    dateF('due_date', L('Vencimiento', 'Due date'), { listVisible: true }),
    currencyFk,
    money('subtotal', L('Subtotal', 'Subtotal')),
    money('tax_total', L('Impuestos', 'Tax')),
    money('total', L('Total', 'Total'), { listVisible: true }),
    money('paid_amount', L('Importe pagado', 'Paid amount'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'issued', 'partially_paid', 'paid', 'cancelled'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    fkF('sales_order_id', L('Pedido de venta', 'Sales order'), 'sales-orders', 'code'),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'issued', permission: 'approve', label: L('Emitir', 'Issue') },
        { from: 'issued', to: 'partially_paid', label: L('Pago parcial', 'Partial payment') },
        { from: 'issued', to: 'paid', label: L('Pagar', 'Pay') },
        { from: 'partially_paid', to: 'paid', label: L('Pagar', 'Pay') },
        { from: 'draft', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

const arInvoiceLines = entity(
  'ar-invoice-lines',
  'ar_invoice_lines',
  L('Líneas de factura (cobro)', 'Receivable invoice lines'),
  'accounts-receivable',
  'none',
  [
    fkF('invoice_id', L('Factura', 'Invoice'), 'ar-invoices', 'code', { required: true, listVisible: true }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code'),
    str('description', L('Descripción', 'Description'), { required: true, maxLength: 200, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true }),
    money('unit_price', L('Precio unitario', 'Unit price'), { required: true }),
    pct('tax_pct', L('% Impuesto', 'Tax %'), { defaultValue: 0 }),
    money('line_total', L('Total de línea', 'Line total'), { listVisible: true }),
    intF('position', L('Posición', 'Position')),
  ],
)

export const accountsReceivableModule = module(
  'accounts-receivable',
  L('Cuentas por Cobrar (AR)', 'Accounts Receivable (AR)'),
  L(
    'Facturas a clientes con líneas, impuestos, vencimientos y seguimiento de cobros.',
    'Customer invoices with lines, taxes, due dates and collection tracking.',
  ),
  'finance',
  'receipt',
  [arInvoices, arInvoiceLines],
)
