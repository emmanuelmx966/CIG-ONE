/** Módulo 14 — Cuentas por Pagar (AP). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, money, module, pct, qty, str } from '../helpers.ts'

const apInvoices = entity(
  'ap-invoices',
  'ap_invoices',
  L('Facturas por pagar', 'Payable invoices'),
  'accounts-payable',
  'company',
  [
    codeF(),
    fkF('supplier_id', L('Proveedor', 'Supplier'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('invoice_date', L('Fecha de factura', 'Invoice date'), { required: true, listVisible: true }),
    dateF('due_date', L('Vencimiento', 'Due date'), { listVisible: true }),
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', {
      required: true,
      key: 'code',
      listVisible: true,
    }),
    money('subtotal', L('Subtotal', 'Subtotal')),
    money('tax_total', L('Impuestos', 'Tax')),
    money('total', L('Total', 'Total'), { listVisible: true }),
    money('paid_amount', L('Importe pagado', 'Paid amount'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'issued', 'partially_paid', 'paid', 'cancelled'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    fkF('purchase_order_id', L('Orden de compra', 'Purchase order'), 'purchase-orders', 'code'),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'issued', permission: 'approve', label: L('Registrar', 'Register') },
        { from: 'issued', to: 'partially_paid', label: L('Pago parcial', 'Partial payment') },
        { from: 'issued', to: 'paid', label: L('Pagar', 'Pay') },
        { from: 'partially_paid', to: 'paid', label: L('Pagar', 'Pay') },
        { from: 'draft', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

const apInvoiceLines = entity(
  'ap-invoice-lines',
  'ap_invoice_lines',
  L('Líneas de factura (pago)', 'Payable invoice lines'),
  'accounts-payable',
  'none',
  [
    fkF('invoice_id', L('Factura', 'Invoice'), 'ap-invoices', 'code', { required: true, listVisible: true }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code'),
    str('description', L('Descripción', 'Description'), { required: true, maxLength: 200, listVisible: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true }),
    money('unit_price', L('Precio unitario', 'Unit price'), { required: true }),
    pct('tax_pct', L('% Impuesto', 'Tax %'), { defaultValue: 0 }),
    money('line_total', L('Total de línea', 'Line total'), { listVisible: true }),
    intF('position', L('Posición', 'Position')),
  ],
)

export const accountsPayableModule = module(
  'accounts-payable',
  L('Cuentas por Pagar (AP)', 'Accounts Payable (AP)'),
  L(
    'Facturas de proveedores con líneas, impuestos, vencimientos y programación de pagos.',
    'Supplier invoices with lines, taxes, due dates and payment scheduling.',
  ),
  'finance',
  'credit-card',
  [apInvoices, apInvoiceLines],
)
