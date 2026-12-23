# Metrology and Calibration

> Module `metrology` — Quality and EHS · Route: `/en/modules/metrology`

Measurement instruments with range and calibration due date, and certified calibration history.

## Permissions

`metrology:read` · `metrology:write` · `metrology:approve`

## Entities

### Measurement instruments (`measurement-instruments`)

- Table: `measurement_instruments` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `instrument_type` | string | — | Instrument type |
| `manufacturer` | string | — | Manufacturer |
| `serial_no` | string | — | Serial number |
| `range_min` | NUMERIC(18,6) | — | Range min |
| `range_max` | NUMERIC(18,6) | — | Range max |
| `unit` | string | — | Unit |
| `calibration_due` | date | — | Calibration due |
| `status` | enum | — | Status — active · out_of_service · retired |



### Calibration records (`calibration-records`)

- Table: `calibration_records`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `instrument_id` | fk | yes | Instrument — → measurement-instruments |
| `calibration_date` | date | yes | Calibration date |
| `next_due` | date | yes | Next due |
| `performed_by` | string | yes | Performed by |
| `result` | enum | yes | Result — pass · adjusted · fail |
| `certificate_no` | string | — | Certificate |
| `deviation` | NUMERIC(18,6) | — | Deviation |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
