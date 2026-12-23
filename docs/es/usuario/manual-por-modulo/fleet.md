# Gestión de Activos y Flotas

> Módulo `fleet` — Mantenimiento · Ruta: `/es/modules/fleet`

Vehículos y equipos móviles con kilometraje, servicios y estado operativo.

## Permisos

`fleet:read` · `fleet:write` · `fleet:approve`

## Entidades

### Vehículos y flota (`fleet-vehicles`)

- Tabla: `fleet_vehicles`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `plate` | string | sí | Placa |
| `model` | string | sí | Modelo |
| `vehicle_type` | enum | sí | Tipo — truck · van · car · forklift · other |
| `year` | integer | — | Año |
| `mileage` | NUMERIC(12,1) | — | Kilometraje |
| `last_service` | date | — | Último servicio |
| `status` | enum | — | Estado — active · maintenance · retired |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
