/** Módulo 22 — Nómina (Payroll). */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, money, module, notesF } from '../helpers.ts'

const payrollRuns = entity(
  'payroll-runs',
  'payroll_runs',
  L('Ejecuciones de nómina', 'Payroll runs'),
  'payroll',
  'company',
  [
    codeF(),
    dateF('period_start', L('Inicio de período', 'Period start'), { required: true, listVisible: true }),
    dateF('period_end', L('Fin de período', 'Period end'), { required: true, listVisible: true }),
    dateF('run_date', L('Fecha de ejecución', 'Run date')),
    money('total_gross', L('Total bruto', 'Total gross'), { listVisible: true }),
    money('total_deductions', L('Total deducciones', 'Total deductions'), { listVisible: true }),
    money('total_net', L('Total neto', 'Total net'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['draft', 'calculated', 'approved', 'paid'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'calculated', label: L('Calcular', 'Calculate') },
        { from: 'calculated', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'approved', to: 'paid', permission: 'approve', label: L('Pagar', 'Pay') },
      ],
    },
  },
)

const payrollLines = entity(
  'payroll-lines',
  'payroll_lines',
  L('Líneas de nómina', 'Payroll lines'),
  'payroll',
  'none',
  [
    fkF('payroll_run_id', L('Nómina', 'Payroll run'), 'payroll-runs', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('employee_id', L('Empleado', 'Employee'), 'employees', 'code', {
      required: true,
      listVisible: true,
    }),
    money('gross', L('Bruto', 'Gross'), { required: true, listVisible: true }),
    money('deductions', L('Deducciones', 'Deductions'), { listVisible: true }),
    money('net', L('Neto', 'Net'), { required: true, listVisible: true }),
    notesF(),
  ],
)

export const payrollModule = module(
  'payroll',
  L('Nómina (Payroll)', 'Payroll'),
  L(
    'Ejecuciones de nómina por período con bruto, deducciones y neto exactos (NUMERIC) por empleado.',
    'Payroll runs per period with exact gross, deductions and net (NUMERIC) per employee.',
  ),
  'hr',
  'wallet',
  [payrollRuns, payrollLines],
)
