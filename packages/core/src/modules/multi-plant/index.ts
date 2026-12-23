/** Módulo 43 — Multi-planta / Multi-compañía. */
import { L } from '../helpers.ts'
import { codeF, entity, isActiveF, module, nameF, str } from '../helpers.ts'

const plants = entity(
  'plants',
  'plants',
  L('Plantas', 'Plants'),
  'multi-plant',
  'company',
  [
    codeF(),
    nameF(),
    str('address', L('Dirección', 'Address'), { maxLength: 300 }),
    str('city', L('Ciudad', 'City'), { maxLength: 100, listVisible: true }),
    str('timezone', L('Zona horaria', 'Timezone'), { maxLength: 50 }),
    isActiveF(),
  ],
)

export const multiPlantModule = module(
  'multi-plant',
  L('Multi-planta / Multi-compañía', 'Multi-plant / Multi-company'),
  L(
    'Administración de las plantas de la compañía (caso base: 3) con alcance de datos y permisos por planta.',
    'Administration of the company plants (base case: 3) with per-plant data scoping and permissions.',
  ),
  'platform',
  'map-pin',
  [plants],
  ['read', 'write', 'approve'],
)
