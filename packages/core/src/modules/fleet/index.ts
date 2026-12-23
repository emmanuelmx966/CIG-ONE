/** Módulo 34 — Gestión de Activos y Flotas. */
import { L } from '../helpers.ts'
import { codeF, dateF, dec, entity, enumF, intF, module, str } from '../helpers.ts'

const fleetVehicles = entity(
  'fleet-vehicles',
  'fleet_vehicles',
  L('Vehículos y flota', 'Fleet vehicles'),
  'fleet',
  'company',
  [
    codeF(),
    str('plate', L('Placa', 'Plate'), { required: true, maxLength: 20, listVisible: true }),
    str('model', L('Modelo', 'Model'), { required: true, maxLength: 100, listVisible: true }),
    enumF('vehicle_type', L('Tipo', 'Type'), ['truck', 'van', 'car', 'forklift', 'other'], {
      required: true,
      listVisible: true,
    }),
    intF('year', L('Año', 'Year'), { min: 1980, max: 2100 }),
    dec('mileage', L('Kilometraje', 'Mileage'), [12, 1], { listVisible: true }),
    dateF('last_service', L('Último servicio', 'Last service')),
    enumF('status', L('Estado', 'Status'), ['active', 'maintenance', 'retired'], {
      defaultValue: 'active',
      listVisible: true,
    }),
  ],
)

export const fleetModule = module(
  'fleet',
  L('Gestión de Activos y Flotas', 'Asset and Fleet Management'),
  L(
    'Vehículos y equipos móviles con kilometraje, servicios y estado operativo.',
    'Vehicles and mobile equipment with mileage, services and operational status.',
  ),
  'maintenance',
  'car',
  [fleetVehicles],
)
