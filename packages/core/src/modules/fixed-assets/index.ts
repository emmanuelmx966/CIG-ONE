/** Módulo 16 — Gestión de Activos Fijos. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, fkF, intF, money, module, nameF, str } from '../helpers.ts'

const fixedAssets = entity(
  'fixed-assets',
  'fixed_assets',
  L('Activos fijos', 'Fixed assets'),
  'fixed-assets',
  'company',
  [
    codeF(),
    nameF(),
    str('category', L('Categoría', 'Category'), { maxLength: 40, listVisible: true }),
    dateF('acquisition_date', L('Fecha de adquisición', 'Acquisition date'), {
      required: true,
      listVisible: true,
    }),
    money('acquisition_cost', L('Costo de adquisición', 'Acquisition cost'), { required: true, listVisible: true }),
    enumF('depreciation_method', L('Método de depreciación', 'Depreciation method'), [
      'straight_line',
      'declining',
    ], { defaultValue: 'straight_line' }),
    intF('useful_life_years', L('Vida útil (años)', 'Useful life (years)'), { required: true, min: 1, max: 99 }),
    money('salvage_value', L('Valor de rescate', 'Salvage value')),
    enumF('status', L('Estado', 'Status'), ['active', 'disposed', 'fully_depreciated'], {
      defaultValue: 'active',
      listVisible: true,
    }),
  ],
  {
    workflow: {
      initial: 'active',
      transitions: [
        { from: 'active', to: 'disposed', permission: 'approve', label: L('Dar de baja', 'Dispose') },
        { from: 'active', to: 'fully_depreciated', permission: 'approve', label: L('Depreciación total', 'Fully depreciate') },
      ],
    },
  },
)

const assetDepreciations = entity(
  'asset-depreciations',
  'fixed_asset_depreciations',
  L('Depreciaciones', 'Depreciations'),
  'fixed-assets',
  'none',
  [
    fkF('asset_id', L('Activo', 'Asset'), 'fixed-assets', 'code', { required: true, listVisible: true }),
    dateF('depreciation_date', L('Fecha', 'Date'), { required: true, listVisible: true }),
    money('amount', L('Importe', 'Amount'), { required: true, listVisible: true }),
    str('journal_ref', L('Referencia de asiento', 'Journal reference'), { maxLength: 60 }),
  ],
)

export const fixedAssetsModule = module(
  'fixed-assets',
  L('Gestión de Activos Fijos', 'Fixed Asset Management'),
  L(
    'Activos fijos con costo, método y vida útil, y su plan de depreciación periódica.',
    'Fixed assets with cost, method and useful life, and their periodic depreciation plan.',
  ),
  'finance',
  'building-2',
  [fixedAssets, assetDepreciations],
)
