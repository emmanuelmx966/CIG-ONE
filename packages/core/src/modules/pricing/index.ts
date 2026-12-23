/** Módulo 21 — Gestión de Precios y Promociones. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, money, module, nameF, pct, qty } from '../helpers.ts'

const priceLists = entity(
  'price-lists',
  'price_lists',
  L('Listas de precios', 'Price lists'),
  'pricing',
  'company',
  [
    codeF(),
    nameF(),
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', {
      required: true,
      key: 'code',
      listVisible: true,
    }),
    dateF('valid_from', L('Vigente desde', 'Valid from'), { listVisible: true }),
    dateF('valid_to', L('Vigente hasta', 'Valid until')),
    enumF('status', L('Estado', 'Status'), ['draft', 'active', 'archived'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'active', permission: 'approve', label: L('Activar', 'Activate') },
        { from: 'active', to: 'archived', permission: 'approve', label: L('Archivar', 'Archive') },
      ],
    },
  },
)

const priceListItems = entity(
  'price-list-items',
  'price_list_items',
  L('Precios por artículo', 'Item prices'),
  'pricing',
  'none',
  [
    fkF('price_list_id', L('Lista de precios', 'Price list'), 'price-lists', 'code', {
      required: true,
      listVisible: true,
    }),
    fkF('item_id', L('Artículo', 'Item'), 'items', 'code', { required: true, listVisible: true }),
    money('unit_price', L('Precio unitario', 'Unit price'), { required: true, listVisible: true }),
    qty('min_qty', L('Cantidad mínima', 'Minimum quantity'), { defaultValue: 1 }),
  ],
)

const promotions = entity(
  'promotions',
  'promotions',
  L('Promociones', 'Promotions'),
  'pricing',
  'company',
  [
    codeF(),
    nameF(),
    pct('discount_pct', L('% Descuento', 'Discount %'), { required: true, listVisible: true }),
    dateF('starts', L('Inicio', 'Starts'), { required: true, listVisible: true }),
    dateF('ends', L('Fin', 'Ends'), { required: true, listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['planned', 'active', 'finished'], {
      defaultValue: 'planned',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'planned',
      transitions: [
        { from: 'planned', to: 'active', permission: 'approve', label: L('Activar', 'Activate') },
        { from: 'active', to: 'finished', permission: 'approve', label: L('Finalizar', 'Finish') },
      ],
    },
  },
)

export const pricingModule = module(
  'pricing',
  L('Gestión de Precios y Promociones', 'Pricing and Promotions'),
  L(
    'Listas de precios por moneda y vigencia, precios escalonados por cantidad y promociones.',
    'Price lists per currency and validity, tiered item prices and promotions.',
  ),
  'sales',
  'tag',
  [priceLists, priceListItems, promotions],
)
