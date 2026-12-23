/**
 * CIG ONE — seed data (idempotent): company, 3 plants, currencies, units,
 * item categories, GL chart, roles, permissions and default branding.
 * No user is seeded: the first admin is created from the browser wizard.
 */

export interface SeedCompany {
  code: string
  name: string
  tax_id: string
  base_currency: string
}

export interface SeedPlant {
  code: string
  name_es: string
  name_en: string
  city: string
  timezone: string
}

export const SEED_COMPANY: SeedCompany = {
  code: 'CIG-MFG',
  name: 'CIG Manufacturing S.A.',
  tax_id: 'B-87654321',
  base_currency: 'USD',
}

/** Base case: three plants. */
export const SEED_PLANTS: SeedPlant[] = [
  {
    code: 'P-NORTE',
    name_es: 'Planta Norte',
    name_en: 'North Plant',
    city: 'Monterrey',
    timezone: 'America/Monterrey',
  },
  {
    code: 'P-CENTRO',
    name_es: 'Planta Centro',
    name_en: 'Central Plant',
    city: 'Ciudad de México',
    timezone: 'America/Mexico_City',
  },
  {
    code: 'P-SUR',
    name_es: 'Planta Sur',
    name_en: 'South Plant',
    city: 'Querétaro',
    timezone: 'America/Mexico_City',
  },
]

export const SEED_CURRENCIES = [
  { code: 'USD', name_es: 'Dólar estadounidense', name_en: 'US Dollar', symbol: '$' },
  { code: 'EUR', name_es: 'Euro', name_en: 'Euro', symbol: '€' },
  { code: 'MXN', name_es: 'Peso mexicano', name_en: 'Mexican Peso', symbol: '$' },
] as const

/** One warehouse per plant (base case). */
export const SEED_WAREHOUSES = [
  { code: 'W-NORTE', name_es: 'Almacén Planta Norte', name_en: 'North Plant Warehouse', city: 'Monterrey' },
  { code: 'W-CENTRO', name_es: 'Almacén Planta Centro', name_en: 'Central Plant Warehouse', city: 'Ciudad de México' },
  { code: 'W-SUR', name_es: 'Almacén Planta Sur', name_en: 'South Plant Warehouse', city: 'Querétaro' },
] as const

export const SEED_UOMS = [
  { code: 'EA', name_es: 'Unidad', name_en: 'Each' },
  { code: 'KG', name_es: 'Kilogramo', name_en: 'Kilogram' },
  { code: 'L', name_es: 'Litro', name_en: 'Liter' },
  { code: 'M', name_es: 'Metro', name_en: 'Meter' },
  { code: 'BOX', name_es: 'Caja', name_en: 'Box' },
] as const

export const SEED_ITEM_CATEGORIES = [
  { code: 'RAW', name_es: 'Materia prima', name_en: 'Raw material' },
  { code: 'FG', name_es: 'Producto terminado', name_en: 'Finished goods' },
  { code: 'PKG', name_es: 'Empaque', name_en: 'Packaging' },
  { code: 'MRO', name_es: 'Repuestos MRO', name_en: 'MRO spares' },
  { code: 'SUP', name_es: 'Suministros', name_en: 'Supplies' },
] as const

export interface SeedAccount {
  code: string
  name_es: string
  name_en: string
  account_type: 'asset' | 'liability' | 'equity' | 'income' | 'expense'
}

export const SEED_GL_ACCOUNTS: SeedAccount[] = [
  { code: '1000', name_es: 'Activos', name_en: 'Assets', account_type: 'asset' },
  { code: '1100', name_es: 'Caja y bancos', name_en: 'Cash and banks', account_type: 'asset' },
  { code: '1200', name_es: 'Cuentas por cobrar', name_en: 'Accounts receivable', account_type: 'asset' },
  { code: '1300', name_es: 'Inventarios', name_en: 'Inventory', account_type: 'asset' },
  { code: '1400', name_es: 'Maquinaria y equipo', name_en: 'Machinery and equipment', account_type: 'asset' },
  { code: '2000', name_es: 'Pasivos', name_en: 'Liabilities', account_type: 'liability' },
  { code: '2100', name_es: 'Cuentas por pagar', name_en: 'Accounts payable', account_type: 'liability' },
  { code: '2200', name_es: 'Impuestos por pagar', name_en: 'Taxes payable', account_type: 'liability' },
  { code: '3000', name_es: 'Capital contable', name_en: 'Equity', account_type: 'equity' },
  { code: '4000', name_es: 'Ingresos', name_en: 'Income', account_type: 'income' },
  { code: '4100', name_es: 'Ventas', name_en: 'Sales', account_type: 'income' },
  { code: '5000', name_es: 'Costo de ventas', name_en: 'Cost of goods sold', account_type: 'expense' },
  { code: '6000', name_es: 'Gastos de operación', name_en: 'Operating expenses', account_type: 'expense' },
]

export interface SeedRole {
  code: string
  name_es: string
  name_en: string
  /** Permission codes as '<module>:<action>' or group rules. */
  permissions: readonly string[]
}

export const SEED_ROLES: SeedRole[] = [
  {
    code: 'SYS_ADMIN',
    name_es: 'Administrador del sistema',
    name_en: 'System administrator',
    permissions: ['*'],
  },
  {
    code: 'PLANT_MANAGER',
    name_es: 'Gerente de planta',
    name_en: 'Plant manager',
    permissions: [
      'production-planning:*', 'plm:*', 'production-orders:*', 'shop-floor:*', 'aps:*', 'subcontracting:*',
      'purchasing:*', 'inventory:*', 'wms:*', 'logistics:*', 'demand:*',
      'sales-orders:*', 'crm:*', 'billing:*', 'pricing:*',
      'quality:*', 'nonconformities:*', 'metrology:*', 'compliance:*', 'ehs:*',
      'preventive-maintenance:*', 'corrective-maintenance:*', 'fleet:*', 'mro:*',
      'hr:read', 'finance:read', 'multi-plant:read', 'reports:write', 'bi:read', 'analytics:read',
    ],
  },
  {
    code: 'OPERATOR',
    name_es: 'Operador',
    name_en: 'Operator',
    permissions: [
      'production-orders:read', 'production-orders:write', 'shop-floor:read', 'shop-floor:write',
      'inventory:read', 'inventory:write', 'wms:read', 'wms:write',
      'quality:read', 'quality:write', 'mro:read', 'mro:write', 'attendance:read', 'attendance:write',
    ],
  },
  {
    code: 'FINANCE_CLERK',
    name_es: 'Analista financiero',
    name_en: 'Finance clerk',
    permissions: [
      'general-ledger:*', 'accounts-receivable:*', 'accounts-payable:*', 'cost-accounting:*',
      'fixed-assets:*', 'treasury:*', 'payroll:*', 'sales-orders:read', 'purchasing:read', 'reports:write',
    ],
  },
  {
    code: 'QUALITY_TECH',
    name_es: 'Técnico de calidad',
    name_en: 'Quality technician',
    permissions: [
      'quality:*', 'nonconformities:*', 'metrology:*', 'compliance:read', 'ehs:read',
      'mdm:read', 'inventory:read', 'reports:write',
    ],
  },
  {
    code: 'AUDITOR',
    name_es: 'Auditor (solo lectura)',
    name_en: 'Auditor (read-only)',
    permissions: ['*:read'],
  },
]
