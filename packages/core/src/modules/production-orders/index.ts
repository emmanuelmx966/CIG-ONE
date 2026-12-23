/** Módulo 3 — Órdenes de Fabricación. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, module, qty } from '../helpers.ts'

const productionOrders = entity(
  'production-orders',
  'production_orders',
  L('Órdenes de fabricación', 'Production orders'),
  'production-orders',
  'plant',
  [
    codeF(),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    fkF('bom_id', L('BOM', 'BOM'), 'boms', 'code'),
    qty('quantity', L('Cantidad planificada', 'Planned quantity'), { required: true, listVisible: true }),
    qty('produced_qty', L('Cantidad producida', 'Produced quantity'), { listVisible: true }),
    qty('scrap_qty', L('Merma', 'Scrap')),
    enumF('status', L('Estado', 'Status'), ['draft', 'released', 'in_progress', 'completed', 'cancelled'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    enumF('priority', L('Prioridad', 'Priority'), ['low', 'normal', 'high'], { defaultValue: 'normal' }),
    dateF('due_date', L('Fecha límite', 'Due date'), { listVisible: true }),
    dateF('start_date', L('Inicio planificado', 'Planned start')),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'released', permission: 'approve', label: L('Liberar', 'Release') },
        { from: 'draft', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
        { from: 'released', to: 'in_progress', label: L('Iniciar', 'Start') },
        { from: 'in_progress', to: 'completed', permission: 'approve', label: L('Completar', 'Complete') },
        { from: 'released', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

export const productionOrdersModule = module(
  'production-orders',
  L('Órdenes de Fabricación', 'Production Orders'),
  L(
    'Órdenes de fabricación por planta con cantidades, prioridad y avance frente al plan.',
    'Plant production orders with quantities, priority and progress against plan.',
  ),
  'manufacturing',
  'factory',
  [productionOrders],
)
