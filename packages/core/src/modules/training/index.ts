/** Módulo 25 — Capacitación y Desarrollo. */
import { L } from '../helpers.ts'
import { codeF, dateF, dec, entity, enumF, fkF, module, pct, str, text } from '../helpers.ts'

const trainingCourses = entity(
  'training-courses',
  'training_courses',
  L('Cursos', 'Courses'),
  'training',
  'company',
  [
    codeF(),
    str('title', L('Título', 'Title'), { required: true, listVisible: true }),
    str('category', L('Categoría', 'Category'), { maxLength: 40, listVisible: true }),
    dec('hours', L('Duración (horas)', 'Duration (hours)'), [7, 2], { listVisible: true }),
    text('description', L('Descripción', 'Description')),
  ],
)

const trainingEnrollments = entity(
  'training-enrollments',
  'training_enrollments',
  L('Inscripciones', 'Enrollments'),
  'training',
  'none',
  [
    fkF('course_id', L('Curso', 'Course'), 'training-courses', 'code', { required: true, listVisible: true }),
    fkF('employee_id', L('Empleado', 'Employee'), 'employees', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('enrolled_at', L('Inscrito el', 'Enrolled on'), { required: true, listVisible: true }),
    dateF('completed_at', L('Completado el', 'Completed on')),
    pct('score', L('Calificación', 'Score'), { min: 0, max: 100, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['enrolled', 'in_progress', 'completed', 'failed'], {
      defaultValue: 'enrolled',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'enrolled',
      transitions: [
        { from: 'enrolled', to: 'in_progress', label: L('Iniciar', 'Start') },
        { from: 'in_progress', to: 'completed', permission: 'approve', label: L('Completar', 'Complete') },
        { from: 'in_progress', to: 'failed', permission: 'approve', label: L('Reprobar', 'Fail') },
      ],
    },
  },
)

export const trainingModule = module(
  'training',
  L('Capacitación y Desarrollo', 'Training and Development'),
  L(
    'Catálogo de cursos con duración y calificaciones, e inscripciones de empleados con avance.',
    'Course catalog with duration and grades, and employee enrollments with progress.',
  ),
  'hr',
  'graduation-cap',
  [trainingCourses, trainingEnrollments],
)
