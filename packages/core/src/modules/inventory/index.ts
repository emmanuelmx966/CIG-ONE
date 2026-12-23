/** Módulo 8 — Gestión de Inventarios. */
import { L } from '../helpers.ts'
import { dtF, entity, enumF, fkF, money, module, notesF, qty, str } from '../helpers.ts'

const stockBalances = entity(
  'stock-balances',
  'stock_balances',
  L('Saldos de inventario', 'Stock balances'),
  'inventory',
  'plant',
  [
    fkF('warehouse_id', L('Almacén', 'Warehouse'), 'warehouses', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    qty('quantity_on_hand', L('Cantidad disponible', 'On-hand quantity'), { listVisible: true }),
    qty('quantity_reserved', L('Cantidad reservada', 'Reserved quantity'), { listVisible: true }),
  ],
  { defaultSortField: 'item_id' },
)

const stockMovements = entity(
  'stock-movements',
  'stock_movements',
  L('Movimientos de inventario', 'Stock movements'),
  'inventory',
  'plant',
  [
    enumF('movement_type', L('Tipo de movimiento', 'Movement type'), [
      'receipt',
      'issue',
      'transfer_in',
      'transfer_out',
      'adjustment',
    ], { required: true, listVisible: true }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    fkF('warehouse_id', L('Almacén', 'Warehouse'), 'warehouses', 'code', { required: true }),
    qty('quantity', L('Cantidad', 'Quantity'), { required: true, listVisible: true }),
    money('unit_cost', L('Costo unitario', 'Unit cost'), { listVisible: true }),
    str('reference', L('Referencia', 'Reference'), { maxLength: 60, listVisible: true }),
    dtF('moved_at', L('Fecha y hora', 'Datetime'), { readOnly: true }),
    notesF(),
  ],
  { defaultSortField: 'moved_at', defaultSortDir: 'desc' },
)

export const inventoryModule = module(
  'inventory',
  L('Gestión de Inventarios', 'Inventory Management'),
  L(
    'Existencias por planta y almacén con historial completo de movimientos y costeo.',
    'On-hand stock per plant and warehouse with full movement history and costing.',
  ),
  'supply',
  'boxes',
  [stockBalances, stockMovements],
)
