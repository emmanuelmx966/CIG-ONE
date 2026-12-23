/** Módulo 17 — Tesorería y Gestión de Efectivo. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, isActiveF, money, module, str } from '../helpers.ts'

const bankAccounts = entity(
  'bank-accounts',
  'bank_accounts',
  L('Cuentas bancarias', 'Bank accounts'),
  'treasury',
  'company',
  [
    codeF(),
    str('bank_name', L('Banco', 'Bank'), { required: true, listVisible: true }),
    str('account_number', L('Número de cuenta', 'Account number'), { maxLength: 40, listVisible: true }),
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', {
      required: true,
      key: 'code',
      listVisible: true,
    }),
    money('current_balance', L('Saldo actual', 'Current balance'), { listVisible: true }),
    isActiveF(),
  ],
)

const cashTransactions = entity(
  'cash-transactions',
  'cash_transactions',
  L('Transacciones de efectivo', 'Cash transactions'),
  'treasury',
  'company',
  [
    fkF('bank_account_id', L('Cuenta bancaria', 'Bank account'), 'bank-accounts', 'code', {
      listVisible: true,
    }),
    enumF('transaction_type', L('Tipo', 'Type'), ['income', 'expense', 'transfer_in', 'transfer_out'], {
      required: true,
      listVisible: true,
    }),
    money('amount', L('Importe', 'Amount'), { required: true, listVisible: true }),
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', { required: true, key: 'code' }),
    dateF('transaction_date', L('Fecha', 'Date'), { required: true, listVisible: true }),
    str('reference', L('Referencia', 'Reference'), { maxLength: 60 }),
    str('description', L('Descripción', 'Description'), { maxLength: 300 }),
    fkF('partner_id', L('Tercero', 'Third party'), 'business-partners', 'code'),
  ],
  { defaultSortField: 'transaction_date', defaultSortDir: 'desc' },
)

const payments = entity(
  'payments',
  'payments',
  L('Pagos y cobros', 'Payments'),
  'treasury',
  'company',
  [
    enumF('direction', L('Dirección', 'Direction'), ['receipt', 'payment'], {
      required: true,
      listVisible: true,
    }),
    fkF('partner_id', L('Tercero', 'Third party'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    money('amount', L('Importe', 'Amount'), { required: true, listVisible: true }),
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', { required: true, key: 'code' }),
    dateF('payment_date', L('Fecha', 'Date'), { required: true, listVisible: true }),
    enumF('method', L('Método', 'Method'), ['cash', 'wire', 'check', 'card'], { required: true }),
    fkF('ar_invoice_id', L('Factura por cobrar', 'Receivable invoice'), 'ar-invoices', 'code'),
    fkF('ap_invoice_id', L('Factura por pagar', 'Payable invoice'), 'ap-invoices', 'code'),
    str('reference', L('Referencia', 'Reference'), { maxLength: 60 }),
  ],
  { defaultSortField: 'payment_date', defaultSortDir: 'desc' },
)

export const treasuryModule = module(
  'treasury',
  L('Tesorería y Gestión de Efectivo', 'Treasury and Cash Management'),
  L(
    'Cuentas bancarias, movimientos de efectivo y pagos/cobros aplicados a facturas.',
    'Bank accounts, cash movements and payments/receipts applied to invoices.',
  ),
  'finance',
  'landmark',
  [bankAccounts, cashTransactions, payments],
)
