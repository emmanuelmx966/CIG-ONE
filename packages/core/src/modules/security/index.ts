/** Módulo 44 — Seguridad y Control de Acceso (RBAC). */
import { L } from '../helpers.ts'
import { boolF, dtF, emailF, entity, enumF, fkF, module, str } from '../helpers.ts'

const users = entity(
  'users',
  'users',
  L('Usuarios', 'Users'),
  'security',
  'none',
  [
    emailF('email', L('Correo', 'Email'), { required: true, listVisible: true }),
    str('full_name', L('Nombre completo', 'Full name'), { required: true, listVisible: true }),
    enumF('locale', L('Idioma', 'Locale'), ['es', 'en'], { defaultValue: 'es' }),
    boolF('is_active', L('Activo', 'Active'), { defaultValue: true, listVisible: true }),
    boolF('must_change_password', L('Debe cambiar contraseña', 'Must change password')),
    dtF('last_login_at', L('Último acceso', 'Last login')),
  ],
  { readOnly: true },
)

const roles = entity(
  'roles',
  'roles',
  L('Roles', 'Roles'),
  'security',
  'none',
  [
    str('code', L('Código', 'Code'), { required: true, maxLength: 40, listVisible: true }),
    str('name_es', L('Nombre (ES)', 'Name (ES)'), { required: true, listVisible: true }),
    str('name_en', L('Nombre (EN)', 'Name (EN)'), { required: true }),
    boolF('is_system', L('Sistema', 'System'), { readOnly: true }),
  ],
  { readOnly: true },
)

const userRoles = entity(
  'user-roles',
  'user_roles',
  L('Roles de usuario', 'User roles'),
  'security',
  'none',
  [
    fkF('user_id', L('Usuario', 'User'), 'users', 'email', { required: true, listVisible: true }),
    fkF('role_id', L('Rol', 'Role'), 'roles', 'code', { required: true, listVisible: true }),
  ],
)

export const securityModule = module(
  'security',
  L('Seguridad y Control de Acceso (RBAC)', 'Security and Access Control (RBAC)'),
  L(
    'Consulta de usuarios y roles (la gestión completa se realiza en el panel de administración) y asignación de roles.',
    'Read view of users and roles (full management happens in the admin panel) and role assignment.',
  ),
  'platform',
  'lock',
  [users, roles, userRoles],
  ['read', 'write'],
)
