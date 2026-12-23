/** Módulo 10 — Logística y Distribución. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, money, module, str } from '../helpers.ts'

const shipments = entity(
  'shipments',
  'shipments',
  L('Envíos', 'Shipments'),
  'logistics',
  'plant',
  [
    codeF(),
    fkF('partner_id', L('Transportista', 'Carrier'), 'business-partners', 'code', { listVisible: true }),
    fkF('customer_id', L('Cliente destino', 'Destination customer'), 'business-partners', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('sales_order_id', L('Pedido de venta', 'Sales order'), 'sales-orders', 'code'),
    dateF('ship_date', L('Fecha de envío', 'Ship date'), { listVisible: true }),
    dateF('arrival_date', L('Fecha de llegada', 'Arrival date')),
    str('tracking_no', L('Número de rastreo', 'Tracking number'), { maxLength: 60, listVisible: true }),
    money('freight_cost', L('Costo de flete', 'Freight cost')),
    enumF('status', L('Estado', 'Status'), ['planned', 'loading', 'in_transit', 'delivered', 'cancelled'], {
      defaultValue: 'planned',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'planned',
      transitions: [
        { from: 'planned', to: 'loading', label: L('Cargar', 'Load') },
        { from: 'loading', to: 'in_transit', label: L('Despachar', 'Dispatch') },
        { from: 'in_transit', to: 'delivered', label: L('Entregar', 'Deliver') },
        { from: 'planned', to: 'cancelled', permission: 'approve', label: L('Cancelar', 'Cancel') },
      ],
    },
  },
)

export const logisticsModule = module(
  'logistics',
  L('Logística y Distribución', 'Logistics and Distribution'),
  L(
    'Envíos a clientes con transportista, rastreo, fechas y costos de flete.',
    'Customer shipments with carrier, tracking, dates and freight costs.',
  ),
  'supply',
  'truck',
  [shipments],
)
