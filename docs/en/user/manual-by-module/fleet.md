# Asset and Fleet Management

> Module `fleet` — Maintenance · Route: `/en/modules/fleet`

Vehicles and mobile equipment with mileage, services and operational status.

## Permissions

`fleet:read` · `fleet:write` · `fleet:approve`

## Entities

### Fleet vehicles (`fleet-vehicles`)

- Table: `fleet_vehicles`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `plate` | string | yes | Plate |
| `model` | string | yes | Model |
| `vehicle_type` | enum | yes | Type — truck · van · car · forklift · other |
| `year` | integer | — | Year |
| `mileage` | NUMERIC(12,1) | — | Mileage |
| `last_service` | date | — | Last service |
| `status` | enum | — | Status — active · maintenance · retired |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
