/** Módulo 12 — Contabilidad General (GL). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, isActiveF, money, module, str } from '../helpers.ts'

const glAccounts = entity(
  'gl-accounts',
  'gl_accounts',
  L('Cuentas contables', 'GL accounts'),
  'general-ledger',
  'company',
  [
    str('code', L('Código', 'Code'), { required: true, maxLength: 20, listVisible: true }),
    str('name', L('Nombre', 'Name'), { required: true, maxLength: 200, listVisible: true }),
    enumF('account_type', L('Tipo', 'Type'), ['asset', 'liability', 'equity', 'income', 'expense'], {
      required: true,
      listVisible: true,
    }),
    fkF('parent_id', L('Cuenta padre', 'Parent account'), 'gl-accounts', 'code'),
    isActiveF(),
  ],
)

const glJournalEntries = entity(
  'gl-journal-entries',
  'gl_journal_entries',
  L('Asientos contables', 'Journal entries'),
  'general-ledger',
  'company',
  [
    codeF(),
    dateF('entry_date', L('Fecha', 'Date'), { required: true, listVisible: true }),
    str('reference', L('Referencia', 'Reference'), { maxLength: 60, listVisible: true }),
    str('description', L('Descripción', 'Description'), { maxLength: 300 }),
    enumF('status', L('Estado', 'Status'), ['draft', 'posted', 'reversed'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'posted', permission: 'approve', label: L('Registrar', 'Post') },
        { from: 'posted', to: 'reversed', permission: 'approve', label: L('Revertir', 'Reverse') },
      ],
    },
  },
)

const glJournalLines = entity(
  'gl-journal-lines',
  'gl_journal_lines',
  L('Líneas de asiento', 'Journal lines'),
  'general-ledger',
  'none',
  [
    fkF('journal_entry_id', L('Asiento', 'Journal entry'), 'gl-journal-entries', 'code', {
      required: true,
      listVisible: true,
    }),
    intF('position', L('Posición', 'Position'), { required: true }),
    fkF('account_id', L('Cuenta', 'Account'), 'gl-accounts', 'code', { required: true, listVisible: true }),
    money('debit', L('Debe', 'Debit'), { listVisible: true }),
    money('credit', L('Haber', 'Credit'), { listVisible: true }),
    str('memo', L('Concepto', 'Memo'), { maxLength: 200 }),
  ],
)

export const generalLedgerModule = module(
  'general-ledger',
  L('Contabilidad General (GL)', 'General Ledger (GL)'),
  L(
    'Plan de cuentas y asientos contables con partida doble: cada asiento debe cuadrar debe = haber.',
    'Chart of accounts and double-entry journals: every entry must balance debit = credit.',
  ),
  'finance',
  'book-open',
  [glAccounts, glJournalEntries, glJournalLines],
)
