/** Módulo 42 — Gestión de Datos Maestros (MDM). */
import { L } from '../helpers.ts'
import {
  boolF,
  codeF,
  dateF,
  dec,
  emailF,
  entity,
  enumF,
  fkF,
  intF,
  isActiveF,
  money,
  module,
  nameF,
  str,
  text,
} from '../helpers.ts'

const businessPartners = entity(
  'business-partners',
  'business_partners',
  L('Terceros', 'Business partners'),
  'mdm',
  'company',
  [
    codeF(),
    enumF('partner_type', L('Tipo', 'Type'), ['customer', 'supplier', 'carrier'], {
      required: true,
      listVisible: true,
    }),
    nameF(),
    str('tax_id', L('Identificación fiscal', 'Tax id'), { maxLength: 50 }),
    emailF('email', L('Correo', 'Email')),
    str('phone', L('Teléfono', 'Phone'), { maxLength: 30 }),
    str('city', L('Ciudad', 'City'), { maxLength: 100, listVisible: true }),
    str('country', L('País', 'Country'), { maxLength: 60 }),
    intF('payment_term_days', L('Días de pago', 'Payment term days'), { min: 0, max: 365 }),
    money('credit_limit', L('Límite de crédito', 'Credit limit'), { listVisible: true }),
    isActiveF(),
  ],
)

const itemCategories = entity(
  'item-categories',
  'item_categories',
  L('Categorías de artículo', 'Item categories'),
  'mdm',
  'company',
  [codeF(), nameF(), text('description', L('Descripción', 'Description'))],
)

const items = entity(
  'items',
  'items',
  L('Artículos', 'Items'),
  'mdm',
  'company',
  [
    codeF(),
    nameF(),
    text('description', L('Descripción', 'Description')),
    fkF('category_id', L('Categoría', 'Category'), 'item-categories', 'code', { listVisible: true }),
    fkF('uom_code', L('Unidad de medida', 'Unit of measure'), 'uoms', 'code', {
      required: true,
      key: 'code',
      listVisible: true,
    }),
    enumF('item_type', L('Tipo', 'Type'), ['raw', 'finished', 'packaging', 'mro', 'supply'], {
      required: true,
      listVisible: true,
    }),
    money('standard_cost', L('Costo estándar', 'Standard cost'), { listVisible: true }),
    money('list_price', L('Precio de lista', 'List price'), { listVisible: true }),
    dec('weight_kg', L('Peso (kg)', 'Weight (kg)'), [10, 3]),
    boolF('lot_tracking', L('Trazabilidad por lote', 'Lot tracking'), { defaultValue: false }),
    isActiveF(),
  ],
)

const uoms = entity(
  'uoms',
  'uoms',
  L('Unidades de medida', 'Units of measure'),
  'mdm',
  'none',
  [
    str('code', L('Código', 'Code'), { required: true, maxLength: 10, listVisible: true }),
    nameF(),
    isActiveF(),
  ],
)

const currencies = entity(
  'currencies',
  'currencies',
  L('Monedas', 'Currencies'),
  'mdm',
  'none',
  [
    str('code', L('Código ISO', 'ISO code'), { required: true, maxLength: 3, listVisible: true }),
    nameF(),
    str('symbol', L('Símbolo', 'Symbol'), { maxLength: 8, listVisible: true }),
    isActiveF(),
  ],
)

const exchangeRates = entity(
  'exchange-rates',
  'exchange_rates',
  L('Tipos de cambio', 'Exchange rates'),
  'mdm',
  'company',
  [
    fkF('currency_code', L('Moneda', 'Currency'), 'currencies', 'code', {
      required: true,
      key: 'code',
      listVisible: true,
    }),
    dec('rate', L('Tipo de cambio', 'Exchange rate'), [12, 6], { required: true, listVisible: true }),
    dateF('valid_from', L('Vigente desde', 'Valid from'), { required: true, listVisible: true }),
  ],
  { defaultSortField: 'valid_from', defaultSortDir: 'desc' },
)

export const mdmModule = module(
  'mdm',
  L('Gestión de Datos Maestros (MDM)', 'Master Data Management (MDM)'),
  L(
    'Datos maestros compartidos: terceros, artículos, categorías, unidades, monedas y tipos de cambio.',
    'Shared master data: business partners, items, categories, units, currencies and exchange rates.',
  ),
  'platform',
  'database',
  [businessPartners, itemCategories, items, uoms, currencies, exchangeRates],
)
