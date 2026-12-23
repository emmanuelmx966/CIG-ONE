# Metrología y Calibración

> Módulo `metrology` — Calidad y EHS · Ruta: `/es/modules/metrology`

Instrumentos de medición con rango y vencimiento de calibración, e historial certificado de calibraciones.

## Permisos

`metrology:read` · `metrology:write` · `metrology:approve`

## Entidades

### Instrumentos de medición (`measurement-instruments`)

- Tabla: `measurement_instruments` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `instrument_type` | string | — | Tipo de instrumento |
| `manufacturer` | string | — | Fabricante |
| `serial_no` | string | — | Número de serie |
| `range_min` | NUMERIC(18,6) | — | Rango mínimo |
| `range_max` | NUMERIC(18,6) | — | Rango máximo |
| `unit` | string | — | Unidad |
| `calibration_due` | date | — | Calibración vence |
| `status` | enum | — | Estado — active · out_of_service · retired |



### Registros de calibración (`calibration-records`)

- Tabla: `calibration_records`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `instrument_id` | fk | sí | Instrumento — → measurement-instruments |
| `calibration_date` | date | sí | Fecha de calibración |
| `next_due` | date | sí | Próxima calibración |
| `performed_by` | string | sí | Realizada por |
| `result` | enum | sí | Resultado — pass · adjusted · fail |
| `certificate_no` | string | — | Certificado |
| `deviation` | NUMERIC(18,6) | — | Desviación |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
