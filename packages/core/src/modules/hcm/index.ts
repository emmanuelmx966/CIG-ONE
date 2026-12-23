/** Módulo 23 — Gestión de Personal (HCM). */
import { L } from '../helpers.ts'
import { codeF, dateF, emailF, entity, enumF, fkF, money, module, nameF, str } from '../helpers.ts'

const departments = entity(
  'departments',
  'departments',
  L('Departamentos', 'Departments'),
  'hcm',
  'company',
  [
    codeF(),
    nameF(),
    fkF('parent_id', L('Departamento padre', 'Parent department'), 'departments', 'code'),
  ],
)

const positions = entity(
  'positions',
  'positions',
  L('Puestos', 'Positions'),
  'hcm',
  'company',
  [
    codeF(),
    str('title', L('Puesto', 'Title'), { required: true, listVisible: true }),
    fkF('department_id', L('Departamento', 'Department'), 'departments', 'code', { listVisible: true }),
    str('salary_grade', L('Nivel salarial', 'Salary grade'), { maxLength: 10 }),
  ],
)

const employees = entity(
  'employees',
  'employees',
  L('Empleados', 'Employees'),
  'hcm',
  'company',
  [
    codeF(),
    str('full_name', L('Nombre completo', 'Full name'), { required: true, listVisible: true }),
    fkF('position_id', L('Puesto', 'Position'), 'positions', 'code', { listVisible: true }),
    fkF('department_id', L('Departamento', 'Department'), 'departments', 'code', { listVisible: true }),
    fkF('plant_id', L('Planta', 'Plant'), 'plants', 'code', { listVisible: true }),
    dateF('hire_date', L('Fecha de ingreso', 'Hire date'), { required: true, listVisible: true }),
    money('base_salary', L('Salario base', 'Base salary'), { listVisible: true }),
    emailF('email', L('Correo', 'Email')),
    str('phone', L('Teléfono', 'Phone'), { maxLength: 30 }),
    enumF('status', L('Estado', 'Status'), ['active', 'on_leave', 'terminated'], {
      defaultValue: 'active',
      listVisible: true,
    }),
    dateF('termination_date', L('Fecha de baja', 'Termination date')),
  ],
  {
    workflow: {
      initial: 'active',
      transitions: [
        { from: 'active', to: 'on_leave', label: L('Permiso', 'Leave') },
        { from: 'on_leave', to: 'active', label: L('Reincorporar', 'Reinstate') },
        { from: 'active', to: 'terminated', permission: 'approve', label: L('Baja', 'Terminate') },
        { from: 'on_leave', to: 'terminated', permission: 'approve', label: L('Baja', 'Terminate') },
      ],
    },
  },
)

export const hcmModule = module(
  'hcm',
  L('Gestión de Personal (HCM)', 'Human Capital Management (HCM)'),
  L(
    'Estructura organizativa (departamentos, puestos) y empleados asignados a plantas con salario base.',
    'Organizational structure (departments, positions) and employees assigned to plants with base salary.',
  ),
  'hr',
  'users',
  [departments, positions, employees],
)
