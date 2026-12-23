/** Módulo 9 — Gestión de Almacenes (WMS). */
import { L } from '../helpers.ts'
import { codeF, entity, enumF, fkF, isActiveF, module, nameF, str } from '../helpers.ts'

const warehouses = entity(
  'warehouses',
  'warehouses',
  L('Almacenes', 'Warehouses'),
  'wms',
  'company',
  [
    codeF(),
    nameF(),
    str('address', L('Dirección', 'Address'), { maxLength: 300 }),
    str('city', L('Ciudad', 'City'), { maxLength: 100, listVisible: true }),
    isActiveF(),
  ],
)

const storageBins = entity(
  'storage-bins',
  'storage_bins',
  L('Ubicaciones', 'Storage bins'),
  'wms',
  'company',
  [
    fkF('warehouse_id', L('Almacén', 'Warehouse'), 'warehouses', 'code', {
      required: true,
      listVisible: true,
    }),
    codeF(),
    nameF(),
    enumF('bin_type', L('Tipo', 'Type'), ['pick', 'bulk', 'staging', 'quarantine'], {
      required: true,
      listVisible: true,
    }),
    isActiveF(),
  ],
)

export const wmsModule = module(
  'wms',
  L('Gestión de Almacenes (WMS)', 'Warehouse Management (WMS)'),
  L(
    'Estructura física de almacenamiento: almacenes y ubicaciones de picking, granel, staging y cuarentena.',
    'Physical storage structure: warehouses and pick, bulk, staging and quarantine bins.',
  ),
  'supply',
  'warehouse',
  [warehouses, storageBins],
)
