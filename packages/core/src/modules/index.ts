/**
 * CIG ONE — module registry: the 45 functional modules.
 * Single source of truth for navigation, permissions, generic CRUD and reports.
 */
import type { EntityDef, ModuleDef, ModuleGroup } from '../types.ts'
import { apsModule } from './aps/index.ts'
import { analyticsModule } from './analytics/index.ts'
import { accountsPayableModule } from './accounts-payable/index.ts'
import { accountsReceivableModule } from './accounts-receivable/index.ts'
import { attendanceModule } from './attendance/index.ts'
import { auditModule } from './audit/index.ts'
import { billingModule } from './billing/index.ts'
import { biModule } from './bi/index.ts'
import { complianceModule } from './compliance/index.ts'
import { correctiveMaintenanceModule } from './corrective-maintenance/index.ts'
import { costAccountingModule } from './cost-accounting/index.ts'
import { crmModule } from './crm/index.ts'
import { demandModule } from './demand/index.ts'
import { documentManagementModule } from './document-management/index.ts'
import { ehsModule } from './ehs/index.ts'
import { fixedAssetsModule } from './fixed-assets/index.ts'
import { fleetModule } from './fleet/index.ts'
import { generalLedgerModule } from './general-ledger/index.ts'
import { hcmModule } from './hcm/index.ts'
import { inventoryModule } from './inventory/index.ts'
import { logisticsModule } from './logistics/index.ts'
import { mdmModule } from './mdm/index.ts'
import { metrologyModule } from './metrology/index.ts'
import { mroModule } from './mro/index.ts'
import { multiPlantModule } from './multi-plant/index.ts'
import { nonconformitiesModule as ncModule } from './nonconformities/index.ts'
import { payrollModule } from './payroll/index.ts'
import { plmModule } from './plm/index.ts'
import { preventiveMaintenanceModule } from './preventive-maintenance/index.ts'
import { pricingModule } from './pricing/index.ts'
import { productionOrdersModule } from './production-orders/index.ts'
import { productionPlanningModule } from './production-planning/index.ts'
import { projectsModule } from './projects/index.ts'
import { purchasingModule } from './purchasing/index.ts'
import { qualityModule } from './quality/index.ts'
import { recruitingModule } from './recruiting/index.ts'
import { reportsModule } from './reports/index.ts'
import { salesOrdersModule } from './sales-orders/index.ts'
import { securityModule } from './security/index.ts'
import { shopFloorModule } from './shop-floor/index.ts'
import { subcontractingModule } from './subcontracting/index.ts'
import { trainingModule } from './training/index.ts'
import { treasuryModule } from './treasury/index.ts'
import { wmsModule } from './wms/index.ts'
import { workflowModule } from './workflow/index.ts'

export const MODULES: readonly ModuleDef[] = [
  productionPlanningModule,
  plmModule,
  productionOrdersModule,
  shopFloorModule,
  apsModule,
  subcontractingModule,
  purchasingModule,
  inventoryModule,
  wmsModule,
  logisticsModule,
  demandModule,
  generalLedgerModule,
  accountsReceivableModule,
  accountsPayableModule,
  costAccountingModule,
  fixedAssetsModule,
  treasuryModule,
  salesOrdersModule,
  crmModule,
  billingModule,
  pricingModule,
  payrollModule,
  hcmModule,
  recruitingModule,
  trainingModule,
  attendanceModule,
  qualityModule,
  ncModule,
  metrologyModule,
  complianceModule,
  ehsModule,
  preventiveMaintenanceModule,
  correctiveMaintenanceModule,
  fleetModule,
  mroModule,
  reportsModule,
  biModule,
  analyticsModule,
  projectsModule,
  documentManagementModule,
  workflowModule,
  mdmModule,
  multiPlantModule,
  securityModule,
  auditModule,
]

const moduleById = new Map<string, ModuleDef>(MODULES.map((m) => [m.id, m]))

const entityBySlug = new Map<string, EntityDef>()
for (const m of MODULES) {
  for (const e of m.entities) {
    entityBySlug.set(e.slug, e)
  }
}

export function getModule(id: string): ModuleDef | undefined {
  return moduleById.get(id)
}

export function getEntity(slug: string): EntityDef | undefined {
  return entityBySlug.get(slug)
}

export const ALL_ENTITIES: readonly EntityDef[] = [...entityBySlug.values()]

export function moduleEntities(moduleId: string): readonly EntityDef[] {
  return moduleById.get(moduleId)?.entities ?? []
}

/** All permission codes derived from the registry (module:action). */
export function allPermissionCodes(): { code: string; moduleId: string; action: string; es: string; en: string }[] {
  const out: { code: string; moduleId: string; action: string; es: string; en: string }[] = []
  for (const m of MODULES) {
    for (const action of m.actions) {
      out.push({
        code: `${m.id}:${action}`,
        moduleId: m.id,
        action,
        es: `${m.name.es} — ${action}`,
        en: `${m.name.en} — ${action}`,
      })
    }
  }
  return out
}

export const GROUP_LABELS: Record<ModuleGroup, { es: string; en: string }> = {
  manufacturing: { es: 'Manufactura', en: 'Manufacturing' },
  supply: { es: 'Cadena de suministro', en: 'Supply chain' },
  finance: { es: 'Finanzas', en: 'Finance' },
  sales: { es: 'Ventas', en: 'Sales' },
  hr: { es: 'Recursos humanos', en: 'Human resources' },
  quality: { es: 'Calidad y EHS', en: 'Quality and EHS' },
  maintenance: { es: 'Mantenimiento', en: 'Maintenance' },
  platform: { es: 'Plataforma', en: 'Platform' },
}

export { MODULES as modules }
