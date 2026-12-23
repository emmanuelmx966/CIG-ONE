/** Módulo 26 — Control de Acceso y Asistencia. */
import { L } from '../helpers.ts'
import { dateF, dtF, entity, enumF, fkF, intF, module } from '../helpers.ts'

const attendanceRecords = entity(
  'attendance-records',
  'attendance_records',
  L('Registros de asistencia', 'Attendance records'),
  'attendance',
  'plant',
  [
    fkF('employee_id', L('Empleado', 'Employee'), 'employees', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('record_date', L('Fecha', 'Date'), { required: true, listVisible: true }),
    dtF('check_in', L('Entrada', 'Check-in'), { listVisible: true }),
    dtF('check_out', L('Salida', 'Check-out')),
    intF('worked_minutes', L('Minutos trabajados', 'Worked minutes'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['present', 'absent', 'late', 'remote', 'holiday'], {
      required: true,
      defaultValue: 'present',
      listVisible: true,
    }),
  ],
  { defaultSortField: 'record_date', defaultSortDir: 'desc' },
)

export const attendanceModule = module(
  'attendance',
  L('Control de Acceso y Asistencia', 'Access and Attendance Control'),
  L(
    'Registros diarios de entrada/salida por planta con minutos trabajados y estados de asistencia.',
    'Daily check-in/check-out records per plant with worked minutes and attendance states.',
  ),
  'hr',
  'clock',
  [attendanceRecords],
)
